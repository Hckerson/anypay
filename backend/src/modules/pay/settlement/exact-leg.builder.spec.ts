import { Logger } from '@nestjs/common';
import { getAssociatedTokenAddressSync } from '@solana/spl-token';
import { NATIVE_MINT } from '@solana/spl-token';
import {
    Keypair,
    type PublicKey,
    SystemProgram,
    type TransactionInstruction,
} from '@solana/web3.js';
import { batchShortfall } from '../../../lib/batch-funding';
import type { RoutingService } from '../routing/routing.service';
import type { ExactInBuild } from '../routing/routing.types';
import { ExactLegBuilder } from './exact-leg.builder';
import type { MainnetCompiler } from './mainnet-compiler';
import { MAINNET_USDC } from './mainnet-payment';
import type { AccountRent } from './account-rent';
import { SwapAssembler } from './swap.assembler';
import { SwapLadder } from './swap-ladder';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const SHARE = 3_000_000n;
/** ExactIn guarantees more than the share: the surplus that must stay with the buyer. */
const MIN_OUT = 3_090_000n;
const owner = Keypair.generate().publicKey;
const vendor = Keypair.generate().publicKey;
const reference = Keypair.generate().publicKey;
const buyerUsdc = getAssociatedTokenAddressSync(MAINNET_USDC, owner);
const vendorUsdc = getAssociatedTokenAddressSync(MAINNET_USDC, vendor);
const ROUTE = {
    router: 'iris',
    swapType: 'aggregator',
    priceImpactPct: '0',
    hops: [],
};

/** Jupiter's setup for a SOL input: a System transfer wrapping it into the buyer's wSOL account. */
const wrapOf = (lamports: bigint) => {
    const ix = SystemProgram.transfer({
        fromPubkey: owner,
        toPubkey: getAssociatedTokenAddressSync(NATIVE_MINT, owner),
        lamports,
    });
    return {
        programId: ix.programId.toBase58(),
        accounts: ix.keys.map(({ pubkey, isSigner, isWritable }) => ({
            pubkey: pubkey.toBase58(),
            isSigner,
            isWritable,
        })),
        data: ix.data.toString('base64'),
    };
};

const setup = ({ wrapSol = false, quotedIn = 1_000n } = {}) => {
    const routing = {
        quoteExactOut: jest
            .fn()
            .mockResolvedValue({ inAmount: quotedIn, route: ROUTE }),
        buildExactIn: jest.fn(
            (p: { inAmount: bigint; destinationTokenAccount: string }) =>
                Promise.resolve<ExactInBuild>({
                    inAmount: p.inAmount,
                    outAmount: MIN_OUT,
                    minOutAmount: MIN_OUT,
                    instructions: {
                        computeBudget: [],
                        setup: wrapSol ? [wrapOf(p.inAmount)] : [],
                        swap: {
                            programId:
                                'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
                            accounts: [
                                {
                                    pubkey: p.destinationTokenAccount,
                                    isSigner: false,
                                    isWritable: true,
                                },
                            ],
                            data: '',
                        },
                        cleanup: null,
                        other: [],
                        tip: null,
                    },
                    addressLookupTableAddresses: [],
                }),
        ),
    };
    const compileRoute = jest.fn(
        (_payer: PublicKey, instructions: TransactionInstruction[]) =>
            Promise.resolve({
                transaction: {
                    message: { header: { numRequiredSignatures: 1 } },
                    instructions,
                },
                resolved: {
                    tables: [],
                    blockhash: 'b',
                    lastValidBlockHeight: 9,
                },
            }),
    );
    const ladder = new SwapLadder(routing as unknown as RoutingService);
    const assembler = new SwapAssembler(
        {
            compileRoute,
            unitsUsed: jest.fn().mockResolvedValue(200_000),
        } as unknown as MainnetCompiler,
        {} as AccountRent,
    );
    return {
        builder: new ExactLegBuilder(ladder, assembler),
        routing,
        compileRoute,
    };
};

/** SPL Token transferChecked: [12, u64 LE amount, decimals]. */
const transfers = (ixs: TransactionInstruction[]) =>
    ixs.filter((ix) => ix.data[0] === 12 && ix.data.length === 10);

const input = (inputMint: string) => ({
    owner: owner.toBase58(),
    destinationWallet: vendor.toBase58(),
    inputMint,
    outUsdcMinor: SHARE,
    reference: reference.toBase58(),
    slippageBps: 100,
});

describe('ExactLegBuilder.build', () => {
    beforeEach(() => jest.spyOn(Logger.prototype, 'warn').mockImplementation());
    afterEach(() => jest.restoreAllMocks());

    it('swaps into the buyer USDC account and pays the vendor exactly the share; the surplus stays with the buyer', async () => {
        const { builder, routing, compileRoute } = setup();

        const payment = await builder.build({
            owner: owner.toBase58(),
            destinationWallet: vendor.toBase58(),
            inputMint: BONK,
            outUsdcMinor: SHARE,
            reference: reference.toBase58(),
            slippageBps: 100,
        });

        expect(routing.buildExactIn.mock.calls[0][0]).toMatchObject({
            destinationTokenAccount: buyerUsdc.toBase58(),
        });
        const [payer, final] = compileRoute.mock.calls.at(-1)!;
        expect(payer.equals(owner)).toBe(true);
        const [bill, ...more] = transfers(final);
        expect(more).toEqual([]);
        expect(bill.data.readBigUInt64LE(1)).toBe(SHARE);
        expect(bill.keys[0].pubkey.equals(buyerUsdc)).toBe(true);
        expect(bill.keys[2].pubkey.equals(vendorUsdc)).toBe(true);
        expect(bill.keys.at(-1)?.pubkey.equals(reference)).toBe(true);
        // CloseAccount (SPL Token 9) never runs: the buyer keeps MIN_OUT − SHARE.
        expect(
            final.some((ix) => ix.data[0] === 9 && ix.keys.length === 3),
        ).toBe(false);
        expect(payment).toMatchObject({
            minOutUsdcMinor: MIN_OUT,
            route: ROUTE,
            reimbursementUsdcMinor: null,
        });
        // The buyer pays the fee and any missing USDC account: theirs and the vendor's.
        expect(payment.feeLamports).toBeGreaterThan(0n);
        expect(payment.createdAtas.map((a) => a.ata.toBase58()).sort()).toEqual(
            [buyerUsdc.toBase58(), vendorUsdc.toBase58()].sort(),
        );
    });

    it('A: a SOL input wrapped in setup is not a tip, so a leg spending ~70% of the SOL is fundable', async () => {
        // 1 SOL in: large enough that counting it twice breaks the funding check.
        const { builder } = setup({ wrapSol: true, quotedIn: 1_000_000_000n });

        const payment = await builder.build(input(NATIVE_MINT.toBase58()));

        // The wrap is the swap input (inBaseUnits), not lamports the buyer tips on top.
        expect(payment.tipLamports).toBe(0n);
        const fee = payment.feeLamports;
        const rents = 2n * 2_039_280n;
        const wallet = ((payment.inBaseUnits + fee + rents) * 10n) / 7n;
        const funding = (tip: bigint) =>
            batchShortfall({
                lamports: wallet,
                rentExempt: 890_880n,
                tokens: {},
                legs: [
                    {
                        mint: NATIVE_MINT.toBase58(),
                        tokensNeeded: 0n,
                        lamportsSpent: payment.inBaseUnits + fee + tip,
                        newAccounts: payment.createdAtas.map((a) => ({
                            address: a.ata.toBase58(),
                            rent: 2_039_280n,
                        })),
                    },
                ],
            });
        expect(funding(payment.tipLamports)).toBeNull();
        // The old count (the wrap again as a tip) refused this payable leg.
        expect(funding(payment.inBaseUnits)).not.toBeNull();
    });
});
