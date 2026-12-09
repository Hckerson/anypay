import { Logger } from '@nestjs/common';
import { NATIVE_MINT, getAssociatedTokenAddressSync } from '@solana/spl-token';
import {
    Keypair,
    type PublicKey,
    type TransactionInstruction,
} from '@solana/web3.js';
import { PayErrorCode } from '../../../common/enums/pay';
import { SWAP_MAX_ACCOUNTS_LADDER } from '../../../common/enums/solana';
import type { RoutingService } from '../routing/routing.service';
import type { ExactInBuild } from '../routing/routing.types';
import { AtomicSwapBuilder } from './atomic-swap.builder';
import type { MainnetCompiler } from './mainnet-compiler';
import { MAINNET_USDC } from './mainnet-payment';
import { SponsoredSwapBuilder } from './sponsored-swap.builder';
import type { AccountRent } from './account-rent';
import type { SponsoredBuilder } from './sponsored.builder';
import { SwapAssembler } from './swap.assembler';
import { SwapLadder } from './swap-ladder';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
const JUP = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';
const USDC = MAINNET_USDC.toBase58();
const SOL_AT_200 = 200n * 10n ** 12n;
const RENT = 2_039_280n;
const owner = Keypair.generate().publicKey;
const vendor = Keypair.generate().publicKey;
const relayer = Keypair.generate().publicKey;
const reference = Keypair.generate().publicKey;
const buyerUsdc = getAssociatedTokenAddressSync(MAINNET_USDC, owner);
const vendorUsdc = getAssociatedTokenAddressSync(MAINNET_USDC, vendor);
const ROUTE = {
    router: 'iris',
    swapType: 'aggregator',
    priceImpactPct: '0',
    hops: [],
};
/** Each mint's swap guarantees this much over what was asked. */
const SURPLUS = 1_000_000n;

const input = (legs: [string, bigint][]) => ({
    owner: owner.toBase58(),
    destinationWallet: vendor.toBase58(),
    reference: reference.toBase58(),
    slippageBps: 100,
    legs: legs.map(([inputMint, outUsdcMinor]) => ({
        inputMint,
        outUsdcMinor,
    })),
});

const setup = ({ tooLargeFirst = false } = {}) => {
    const asked = new Map<string, bigint>();
    const routing = {
        quoteExactOut: jest.fn(
            (p: { inputMint: string; outUsdcMinor: bigint }) => {
                asked.set(p.inputMint, p.outUsdcMinor);
                return Promise.resolve({ inAmount: 1_000n, route: ROUTE });
            },
        ),
        buildExactIn: jest.fn(
            (p: {
                inputMint: string;
                inAmount: bigint;
                destinationTokenAccount: string;
            }) =>
                Promise.resolve<ExactInBuild>({
                    inAmount: p.inAmount,
                    outAmount: asked.get(p.inputMint)! + SURPLUS,
                    minOutAmount: asked.get(p.inputMint)! + SURPLUS,
                    instructions: {
                        computeBudget: [],
                        setup: [],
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
                            data: Buffer.from(p.inputMint).toString('base64'),
                        },
                        cleanup: null,
                        other: [],
                        tip: null,
                    },
                    addressLookupTableAddresses: [`Table-${p.inputMint}`],
                }),
        ),
    };
    let compiles = 0;
    const compileRoute = jest.fn(
        (payer: PublicKey, instructions: TransactionInstruction[]) =>
            Promise.resolve(
                tooLargeFirst && compiles++ === 0
                    ? null
                    : {
                          transaction: {
                              message: {
                                  header: {
                                      numRequiredSignatures: payer.equals(owner)
                                          ? 1
                                          : 2,
                                  },
                              },
                              instructions,
                          },
                          resolved: {
                              tables: [],
                              blockhash: 'b',
                              lastValidBlockHeight: 9,
                          },
                      },
            ),
    );
    const compiler = {
        compileRoute,
        unitsUsed: jest.fn().mockResolvedValue(300_000),
    } as unknown as MainnetCompiler;
    const sponsored = {
        assertRelayerAccount: jest.fn().mockResolvedValue(undefined),
    } as unknown as SponsoredBuilder;
    const rent = {
        missing: jest.fn((_n: unknown, atas: unknown[]) =>
            Promise.resolve(RENT * BigInt(atas.length)),
        ),
    } as unknown as AccountRent;
    const ladder = new SwapLadder(routing as unknown as RoutingService);
    const assembler = new SwapAssembler(compiler, rent);
    const builder = new AtomicSwapBuilder(
        ladder,
        assembler,
        new SponsoredSwapBuilder(ladder, assembler, sponsored, rent),
    );
    return { builder, routing, compileRoute };
};

const finalIxs = (compileRoute: jest.Mock) =>
    (
        compileRoute.mock.calls.at(-1) as [PublicKey, TransactionInstruction[]]
    )[1];
/** SPL Token transferChecked: [12, u64 LE amount, decimals]. */
const transfers = (ixs: TransactionInstruction[]) =>
    ixs.filter((ix) => ix.data[0] === 12 && ix.data.length === 10);

describe('AtomicSwapBuilder.buildAtomic', () => {
    beforeEach(() => jest.spyOn(Logger.prototype, 'warn').mockImplementation());
    afterEach(() => jest.restoreAllMocks());

    it('swaps two tokens into the buyer USDC account in one transaction, then pays the vendor the whole bill', async () => {
        const { builder, routing, compileRoute } = setup();

        const payment = await builder.buildAtomic(
            input([
                [BONK, 3_000_000n],
                [JUP, 2_000_000n],
            ]),
        );

        expect(routing.buildExactIn).toHaveBeenCalledTimes(2);
        for (const [p] of routing.buildExactIn.mock.calls) {
            expect(p).toMatchObject({
                destinationTokenAccount: buyerUsdc.toBase58(),
                payer: undefined,
            });
        }
        expect(compileRoute.mock.calls[1][0].equals(owner)).toBe(true);
        const [bill, ...rest] = transfers(finalIxs(compileRoute));
        expect(rest).toEqual([]);
        expect(bill.data.readBigUInt64LE(1)).toBe(5_000_000n);
        expect(bill.keys[2].pubkey.equals(vendorUsdc)).toBe(true);
        expect(bill.keys.at(-1)?.pubkey.equals(reference)).toBe(true);
        expect(payment.legs).toEqual([
            expect.objectContaining({
                inputMint: BONK,
                minOutUsdcMinor: 4_000_000n,
                route: ROUTE,
            }),
            expect.objectContaining({
                inputMint: JUP,
                minOutUsdcMinor: 3_000_000n,
                route: ROUTE,
            }),
        ]);
        expect(payment).toMatchObject({
            minOutUsdcMinor: 7_000_000n,
            reimbursementUsdcMinor: null,
        });
        // The buyer pays the fee and any missing USDC account: theirs and the vendor's.
        expect(payment.feeLamports).toBeGreaterThan(0n);
        expect(payment.createdAtas.map((a) => a.ata.toBase58()).sort()).toEqual(
            [buyerUsdc.toBase58(), vendorUsdc.toBase58()].sort(),
        );
    });

    it('sponsored: the relayer pays, held USDC counts unswapped, and the one swap also covers the most it can be owed', async () => {
        const { builder, routing, compileRoute } = setup();

        const payment = await builder.buildAtomic(
            input([
                [USDC, 1_000_000n],
                [JUP, 2_000_000n],
            ]),
            {
                relayer,
                solPriceUsdScaled: SOL_AT_200,
            },
        );

        expect(routing.quoteExactOut).toHaveBeenCalledTimes(1);
        const [[asked]] = routing.quoteExactOut.mock.calls;
        expect(asked.outUsdcMinor).toBeGreaterThan(2_000_000n);
        expect(routing.buildExactIn.mock.calls[0][0]).toMatchObject({
            payer: relayer.toBase58(),
        });
        expect(compileRoute.mock.calls[1][0].equals(relayer)).toBe(true);
        const [bill, repay] = transfers(finalIxs(compileRoute));
        expect(bill.data.readBigUInt64LE(1)).toBe(3_000_000n);
        expect(repay.data.readBigUInt64LE(1)).toBe(
            payment.reimbursementUsdcMinor,
        );
        expect(payment.legs[0]).toEqual({
            inputMint: USDC,
            outUsdcMinor: 1_000_000n,
            inBaseUnits: 1_000_000n,
            minOutUsdcMinor: 1_000_000n,
            route: null,
        });
        expect(payment).toMatchObject({
            feeLamports: 0n,
            tipLamports: 0n,
            createdAtas: [],
        });
        expect(payment.reimbursementUsdcMinor).toBeGreaterThan(0n);
    });

    it('steps every leg down the ladder together when the transaction is too large', async () => {
        const { builder, routing } = setup({ tooLargeFirst: true });

        await builder.buildAtomic(
            input([
                [BONK, 3_000_000n],
                [JUP, 2_000_000n],
            ]),
        );

        expect(routing.quoteExactOut).toHaveBeenCalledTimes(2);
        const rungs = routing.buildExactIn.mock.calls.map(
            ([p]) => (p as { maxAccounts?: number }).maxAccounts,
        );
        expect(rungs).toEqual([
            SWAP_MAX_ACCOUNTS_LADDER[0],
            SWAP_MAX_ACCOUNTS_LADDER[0],
            SWAP_MAX_ACCOUNTS_LADDER[1],
            SWAP_MAX_ACCOUNTS_LADDER[1],
        ]);
    });

    it.each([
        ['one leg', [[BONK, 1n]], false],
        [
            'more legs than the cap',
            [
                [BONK, 1n],
                [JUP, 1n],
                [USDC, 1n],
            ],
            false,
        ],
        [
            'the same mint twice',
            [
                [BONK, 1n],
                [BONK, 1n],
            ],
            false,
        ],
        [
            'an empty leg',
            [
                [BONK, 0n],
                [JUP, 1n],
            ],
            false,
        ],
        [
            'sponsored native SOL',
            [
                [NATIVE_MINT.toBase58(), 1n],
                [JUP, 1n],
            ],
            true,
        ],
    ] as [string, [string, bigint][], boolean][])(
        'refuses %s as VALIDATION before routing',
        async (_label, legs, sponsor) => {
            const { builder, routing } = setup();

            await expect(
                builder.buildAtomic(
                    input(legs),
                    sponsor
                        ? { relayer, solPriceUsdScaled: SOL_AT_200 }
                        : undefined,
                ),
            ).rejects.toMatchObject({ code: PayErrorCode.VALIDATION });
            expect(routing.quoteExactOut).not.toHaveBeenCalled();
        },
    );
});
