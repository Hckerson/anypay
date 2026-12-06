import { Injectable, Logger } from '@nestjs/common';
import {
    ASSOCIATED_TOKEN_PROGRAM_ID,
    createAssociatedTokenAccountIdempotentInstruction,
    createTransferCheckedInstruction,
    getAssociatedTokenAddressSync,
} from '@solana/spl-token';
import {
    type AddressLookupTableAccount,
    ComputeBudgetInstruction,
    ComputeBudgetProgram,
    PACKET_DATA_SIZE,
    PublicKey,
    SystemInstruction,
    SystemProgram,
    TransactionInstruction,
    TransactionMessage,
    VersionedTransaction,
} from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { BPS_DENOMINATOR, USDC_DECIMALS } from '../../../common/enums/money';
import {
    DEFAULT_COMPUTE_UNITS_PER_INSTRUCTION,
    LAMPORTS_PER_SIGNATURE,
    MAINNET_SWAP_PAD_ATTEMPTS,
    MAX_COMPUTE_UNIT_LIMIT,
    MICRO_LAMPORTS_PER_LAMPORT,
    MIN_SWAP_PAD_BPS,
    USDC_MINT,
} from '../../../common/enums/solana';
import { Network } from '../../../../generated/prisma/enums';
import { ceilDiv } from '../../../lib/money';
import { RoutingService } from '../routing/routing.service';
import type { JupiterInstruction } from '../routing/jupiter.schema';
import type { ExactInBuild, RouteSummary } from '../routing/routing.types';
import { MainnetConnection } from './mainnet-connection';

const USDC = new PublicKey(USDC_MINT[Network.MAINNET]);

export interface MainnetPaymentInput {
    owner: string;
    destinationWallet: string;
    inputMint: string;
    outUsdcMinor: bigint;
    reference: string;
    slippageBps: number;
}

export interface MainnetPayment {
    /** Unsigned; the owner signs it in their wallet. */
    transaction: VersionedTransaction;
    inBaseUnits: bigint;
    minOutUsdcMinor: bigint;
    /** null for a direct USDC transfer (no swap). */
    route: RouteSummary | null;
    blockhash: string;
    lastValidBlockHeight: number;
    /** Every ATA the transaction creates if missing; the funding check prices the ones that are. */
    createdAtas: CreatedAta[];
    /** Upper bound of the network and priority fee the payer is charged. */
    feeLamports: bigint;
    /** Lamports Jupiter's tip and other instructions transfer out of the payer's wallet. */
    tipLamports: bigint;
}

export interface CreatedAta {
    ata: PublicKey;
    mint: PublicKey;
    tokenProgram: PublicKey;
}

type Amounts = Pick<
    MainnetPayment,
    'inBaseUnits' | 'minOutUsdcMinor' | 'route' | 'tipLamports'
>;

/** Associated Token Program instructions: Create = no data, CreateIdempotent = 1 (RecoverNested = 2). */
const ATA_CREATE_MAX_DISCRIMINATOR = 1;

const toInstruction = ({
    programId,
    accounts,
    data,
}: JupiterInstruction): TransactionInstruction =>
    new TransactionInstruction({
        programId: new PublicKey(programId),
        keys: accounts.map(({ pubkey, isSigner, isWritable }) => ({
            pubkey: new PublicKey(pubkey),
            isSigner,
            isWritable,
        })),
        data: Buffer.from(data, 'base64'),
    });

const writesTo = (ix: JupiterInstruction, account: string): boolean =>
    ix.accounts.some((a) => a.pubkey === account && a.isWritable);

/** Solana Pay: the reference rides as a read-only non-signer key on an instruction we own. */
const withReference = (
    ix: TransactionInstruction,
    reference: PublicKey,
): TransactionInstruction => {
    ix.keys.push({ pubkey: reference, isSigner: false, isWritable: false });
    return ix;
};

const createdAtas = (instructions: TransactionInstruction[]): CreatedAta[] => {
    const atas = instructions
        .filter(
            (ix) =>
                ix.programId.equals(ASSOCIATED_TOKEN_PROGRAM_ID) &&
                (ix.data.length === 0 ||
                    ix.data[0] <= ATA_CREATE_MAX_DISCRIMINATOR),
        )
        // Create(Idempotent) accounts: payer, ata, wallet, mint, system program, token program.
        .map((ix) => ({
            ata: ix.keys[1].pubkey,
            mint: ix.keys[3].pubkey,
            tokenProgram: ix.keys[5].pubkey,
        }));
    return atas.filter(
        (created, i) =>
            atas.findIndex((other) => other.ata.equals(created.ata)) === i,
    );
};

/** Lamports the payer sends in plain System transfers (Jupiter's tip and `other` instructions). */
const lamportsSent = (
    instructions: TransactionInstruction[],
    payer: PublicKey,
): bigint =>
    instructions
        .filter(
            (ix) =>
                ix.programId.equals(SystemProgram.programId) &&
                SystemInstruction.decodeInstructionType(ix) === 'Transfer',
        )
        .map((ix) => SystemInstruction.decodeTransfer(ix))
        .filter(({ fromPubkey }) => fromPubkey.equals(payer))
        .reduce((sum, { lamports }) => sum + BigInt(lamports), 0n);

/** Base fee per signature plus price × limit; without a limit, the runtime default per instruction. */
const feeLamports = (
    instructions: TransactionInstruction[],
    signatures: number,
): bigint => {
    let microLamports = 0n;
    let limit: bigint | null = null;
    let others = 0n;
    for (const ix of instructions) {
        if (!ix.programId.equals(ComputeBudgetProgram.programId)) {
            others++;
            continue;
        }
        const type = ComputeBudgetInstruction.decodeInstructionType(ix);
        if (type === 'SetComputeUnitPrice') {
            microLamports = BigInt(
                ComputeBudgetInstruction.decodeSetComputeUnitPrice(ix)
                    .microLamports,
            );
        } else if (type === 'SetComputeUnitLimit') {
            const units = BigInt(
                ComputeBudgetInstruction.decodeSetComputeUnitLimit(ix).units,
            );
            limit =
                units < MAX_COMPUTE_UNIT_LIMIT ? units : MAX_COMPUTE_UNIT_LIMIT;
        }
    }
    const byDefault = DEFAULT_COMPUTE_UNITS_PER_INSTRUCTION * others;
    const units =
        limit ??
        (byDefault < MAX_COMPUTE_UNIT_LIMIT
            ? byDefault
            : MAX_COMPUTE_UNIT_LIMIT);
    return (
        LAMPORTS_PER_SIGNATURE * BigInt(signatures) +
        ceilDiv(microLamports * units, MICRO_LAMPORTS_PER_LAMPORT)
    );
};

/**
 * Builds the unsigned mainnet payment that settles the invoice in USDC to the
 * vendor: a direct USDC transfer, or a Jupiter swap that never guarantees less
 * USDC than the invoice. Either way it creates the vendor's USDC account if
 * missing and carries the quote reference.
 */
@Injectable()
export class MainnetSwapBuilder {
    private readonly logger = new Logger(MainnetSwapBuilder.name);

    constructor(
        private readonly routing: RoutingService,
        private readonly mainnet: MainnetConnection,
    ) {}

    async buildMainnetPayment(
        input: MainnetPaymentInput,
    ): Promise<MainnetPayment> {
        const owner = this.publicKey(input.owner);
        const vendor = this.publicKey(input.destinationWallet);
        const reference = this.publicKey(input.reference);
        const vendorAta = this.usdcAta(vendor);
        // The buyer pays the vendor ATA rent, as on devnet.
        const createVendorAta =
            createAssociatedTokenAccountIdempotentInstruction(
                owner,
                vendorAta,
                vendor,
                USDC,
            );

        if (input.inputMint === USDC.toBase58()) {
            // Jupiter can't swap USDC into USDC: pay it straight to the vendor.
            const transfer = createTransferCheckedInstruction(
                this.usdcAta(owner),
                USDC,
                vendorAta,
                owner,
                input.outUsdcMinor,
                USDC_DECIMALS,
            );
            return this.finish(
                owner,
                [createVendorAta, withReference(transfer, reference)],
                [],
                {
                    inBaseUnits: input.outUsdcMinor,
                    minOutUsdcMinor: input.outUsdcMinor,
                    route: null,
                    tipLamports: 0n,
                },
            );
        }

        const quote = await this.routing.quoteExactOut({
            inputMint: input.inputMint,
            outUsdcMinor: input.outUsdcMinor,
            taker: input.owner,
        });
        const build = await this.buildCovering(
            input,
            quote.inAmount,
            vendorAta.toBase58(),
        );
        const { computeBudget, setup, swap, cleanup, other, tip } =
            build.instructions;
        // 0-lamport self transfer carries the reference: SPL Memo rejects
        // non-signer accounts, and Jupiter's swap stays untouched.
        const referenceIx = withReference(
            SystemProgram.transfer({
                fromPubkey: owner,
                toPubkey: owner,
                lamports: 0,
            }),
            reference,
        );
        const extras = [...other, ...(tip ? [tip] : [])].map(toInstruction);
        const instructions = [
            ...computeBudget.map(toInstruction),
            // Jupiter's setup creates only the taker's accounts.
            createVendorAta,
            ...[...setup, swap, ...(cleanup ? [cleanup] : [])].map(
                toInstruction,
            ),
            ...extras,
            referenceIx,
        ];
        return this.finish(
            owner,
            instructions,
            build.addressLookupTableAddresses,
            {
                inBaseUnits: build.inAmount,
                minOutUsdcMinor: build.minOutAmount,
                route: quote.route,
                // Setup's SOL wrap is already in inBaseUnits; only tips and extras add to it.
                tipLamports: lamportsSent(extras, owner),
            },
        );
    }

    private publicKey(address: string): PublicKey {
        try {
            return new PublicKey(address);
        } catch (error) {
            throw new PayError(PayErrorCode.VALIDATION, { cause: error });
        }
    }

    private usdcAta(wallet: PublicKey): PublicKey {
        try {
            return getAssociatedTokenAddressSync(USDC, wallet);
        } catch (error) {
            throw new PayError(PayErrorCode.VALIDATION, { cause: error });
        }
    }

    /** Resolves blockhash and lookup tables on mainnet, then compiles the v0 transaction. */
    private async finish(
        owner: PublicKey,
        instructions: TransactionInstruction[],
        tableAddresses: string[],
        amounts: Amounts,
    ): Promise<MainnetPayment> {
        const { tables, blockhash, lastValidBlockHeight } =
            await this.mainnet.run(async (connection) => {
                const [latest, ...lookups] = await Promise.all([
                    connection.getLatestBlockhash(),
                    ...tableAddresses.map((address) =>
                        connection.getAddressLookupTable(
                            new PublicKey(address),
                        ),
                    ),
                ]);
                return {
                    ...latest,
                    tables: lookups.map(({ value }) => value),
                };
            });
        const active = tables.filter(
            (table): table is AddressLookupTableAccount =>
                table?.isActive() ?? false,
        );
        if (active.length !== tables.length) {
            this.logger.warn('jupiter lookup table missing or deactivated');
            throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
        }
        const transaction = this.compile(
            owner,
            blockhash,
            instructions,
            active,
        );
        return {
            ...amounts,
            transaction,
            blockhash,
            lastValidBlockHeight,
            createdAtas: createdAtas(instructions),
            feeLamports: feeLamports(
                instructions,
                transaction.message.header.numRequiredSignatures,
            ),
        };
    }

    /** A v0 transaction that fits one packet, else ROUTE_UNAVAILABLE. */
    private compile(
        payer: PublicKey,
        blockhash: string,
        instructions: TransactionInstruction[],
        tables: AddressLookupTableAccount[],
    ): VersionedTransaction {
        try {
            const transaction = new VersionedTransaction(
                new TransactionMessage({
                    payerKey: payer,
                    recentBlockhash: blockhash,
                    instructions,
                }).compileToV0Message(tables),
            );
            const size = transaction.serialize().length;
            if (size <= PACKET_DATA_SIZE) return transaction;
            this.logger.warn(`mainnet payment tx is ${size} bytes`);
        } catch (error) {
            // web3.js throws while encoding a message past the packet buffer.
            const reason = error instanceof Error ? error.message : 'unknown';
            this.logger.warn(`mainnet payment tx did not compile: ${reason}`);
        }
        throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
    }

    /**
     * /order is RFQ-priced while /build routes through the aggregator, so the
     * quoted input can fall short. Pad, then pad again, and accept only a build
     * that spends exactly the padded input into the vendor's ATA and
     * guarantees at least the invoice.
     */
    private async buildCovering(
        { inputMint, outUsdcMinor, owner, slippageBps }: MainnetPaymentInput,
        quotedIn: bigint,
        vendorAta: string,
    ): Promise<ExactInBuild> {
        const padBps = Math.max(slippageBps, MIN_SWAP_PAD_BPS);
        for (let attempt = 1; attempt <= MAINNET_SWAP_PAD_ATTEMPTS; attempt++) {
            const padded = ceilDiv(
                quotedIn * BigInt(BPS_DENOMINATOR + padBps * attempt),
                BigInt(BPS_DENOMINATOR),
            );
            const build = await this.routing.buildExactIn({
                inputMint,
                inAmount: padded,
                taker: owner,
                destinationTokenAccount: vendorAta,
                slippageBps,
            });
            if (
                build.inAmount !== padded ||
                !writesTo(build.instructions.swap, vendorAta)
            ) {
                this.logger.warn(
                    'jupiter build ignored the input amount or the vendor account',
                );
                throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
            }
            if (build.minOutAmount >= outUsdcMinor) return build;
            this.logger.warn(
                `swap min out ${build.minOutAmount} < ${outUsdcMinor} at pad ${attempt}`,
            );
        }
        throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
    }
}
