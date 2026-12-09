import { ASSOCIATED_TOKEN_PROGRAM_ID } from '@solana/spl-token';
import {
    ComputeBudgetInstruction,
    ComputeBudgetProgram,
    PublicKey,
    SystemInstruction,
    SystemProgram,
    TransactionInstruction,
} from '@solana/web3.js';
import {
    DEFAULT_COMPUTE_UNITS_PER_INSTRUCTION,
    LAMPORTS_PER_SIGNATURE,
    MAX_COMPUTE_UNIT_LIMIT,
    MICRO_LAMPORTS_PER_LAMPORT,
} from '../../../common/enums/solana';
import { ceilDiv } from '../../../lib/money';
import type { JupiterInstruction } from '../routing/jupiter.schema';

export interface CreatedAta {
    ata: PublicKey;
    mint: PublicKey;
    tokenProgram: PublicKey;
}

/** A created ATA and who funds its rent: the buyer, or the relayer on a sponsored payment. */
export interface PaidAta extends CreatedAta {
    payer: PublicKey;
}

/** Associated Token Program instructions: Create = no data, CreateIdempotent = 1 (RecoverNested = 2). */
const ATA_CREATE_MAX_DISCRIMINATOR = 1;

export const toInstruction = ({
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

export const writesTo = (ix: JupiterInstruction, account: string): boolean =>
    ix.accounts.some((a) => a.pubkey === account && a.isWritable);

/** Solana Pay: the reference rides as a read-only non-signer key on an instruction we own. */
export const withReference = (
    ix: TransactionInstruction,
    reference: PublicKey,
): TransactionInstruction => {
    ix.keys.push({ pubkey: reference, isSigner: false, isWritable: false });
    return ix;
};

/** Every ATA the instructions create if missing, once each, with who pays its rent. */
export const createdAtas = (
    instructions: TransactionInstruction[],
): PaidAta[] => {
    const atas = instructions
        .filter(
            (ix) =>
                ix.programId.equals(ASSOCIATED_TOKEN_PROGRAM_ID) &&
                (ix.data.length === 0 ||
                    ix.data[0] <= ATA_CREATE_MAX_DISCRIMINATOR),
        )
        // Create(Idempotent) accounts: payer, ata, wallet, mint, system program, token program.
        .map((ix) => ({
            payer: ix.keys[0].pubkey,
            ata: ix.keys[1].pubkey,
            mint: ix.keys[3].pubkey,
            tokenProgram: ix.keys[5].pubkey,
        }));
    return atas.filter(
        (created, i) =>
            atas.findIndex((other) => other.ata.equals(created.ata)) === i,
    );
};

/** Lamports `payer` sends in plain System transfers (Jupiter's tip and `other` instructions). */
export const lamportsSent = (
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

/** The compute-unit price (µlamports) the instructions set, 0 when none. */
export const unitPrice = (instructions: TransactionInstruction[]): bigint => {
    const ix = instructions.find(
        (i) =>
            i.programId.equals(ComputeBudgetProgram.programId) &&
            ComputeBudgetInstruction.decodeInstructionType(i) ===
                'SetComputeUnitPrice',
    );
    return ix
        ? BigInt(
              ComputeBudgetInstruction.decodeSetComputeUnitPrice(ix)
                  .microLamports,
          )
        : 0n;
};

/** Base fee per signature plus price × limit; without a limit, the runtime default per instruction. */
export const feeLamports = (
    instructions: TransactionInstruction[],
    signatures: number,
): bigint => {
    let limit: bigint | null = null;
    let others = 0n;
    for (const ix of instructions) {
        if (!ix.programId.equals(ComputeBudgetProgram.programId)) {
            others++;
        } else if (
            ComputeBudgetInstruction.decodeInstructionType(ix) ===
            'SetComputeUnitLimit'
        ) {
            limit = BigInt(
                ComputeBudgetInstruction.decodeSetComputeUnitLimit(ix).units,
            );
        }
    }
    const units = limit ?? DEFAULT_COMPUTE_UNITS_PER_INSTRUCTION * others;
    const capped =
        units < MAX_COMPUTE_UNIT_LIMIT ? units : MAX_COMPUTE_UNIT_LIMIT;
    return (
        LAMPORTS_PER_SIGNATURE * BigInt(signatures) +
        ceilDiv(unitPrice(instructions) * capped, MICRO_LAMPORTS_PER_LAMPORT)
    );
};
