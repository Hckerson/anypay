import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import type { Connection } from '@solana/web3.js';
import { Network, PaymentStatus } from '../../../../generated/prisma/enums';
import { USDC_MINT } from '../../../common/enums/solana';
import {
    type PendingPayment,
    PaymentInspectorService,
} from './payment-inspector.service';

const WINDOW_MS = 120_000;
const DEVNET_USDC = USDC_MINT[Network.DEVNET];

interface Fixture {
    signature: string;
    meta: {
        err: unknown;
        preTokenBalances: { mint: string }[];
        postTokenBalances: { mint: string }[];
    };
    transaction: { message: { accountKeys: string[] } };
}

/** Trimmed real devnet transfers (test/fixtures/solana), shaped like getTransaction's result. */
const recorded = (
    name: string,
    edit: (f: Fixture) => void = () => undefined,
) => {
    const f = JSON.parse(
        readFileSync(
            join(__dirname, '../../../../test/fixtures/solana', `${name}.json`),
            'utf8',
        ),
    ) as Fixture;
    edit(f);
    const key = (address: string) => ({ toBase58: () => address });
    return {
        signature: f.signature,
        tx: {
            meta: {
                ...f.meta,
                loadedAddresses: { writable: [], readonly: [] },
            },
            transaction: {
                message: {
                    staticAccountKeys:
                        f.transaction.message.accountKeys.map(key),
                },
            },
        },
    };
};

// 1000 base units of devnet USDC from HwTY… to 5yAS…; CgJp… is one of its account keys.
const USDC = recorded('devnet-usdc-transfer');
// 100 lamports to the devnet faucet: a real transaction that does not pay this invoice.
const UNRELATED = recorded('devnet-sol-transfer');

const payment = (
    over: Partial<{
        signature: string | null;
        submittedAt: Date;
        inBaseUnits: bigint;
        outUsdcMinor: bigint;
        reference: string;
        network: Network;
        messageHash: string;
    }> = {},
): PendingPayment => ({
    id: 'pay_1',
    intentId: 'int_1',
    signature: over.signature === undefined ? USDC.signature : over.signature,
    submittedAt: over.submittedAt ?? new Date(),
    quote: {
        mint: DEVNET_USDC,
        reference:
            over.reference ?? 'CgJphe1m7kQfSL1LMsPne9tqevw86bTFuHAQTthXpnGy',
        inBaseUnits: over.inBaseUnits ?? 1000n,
        outUsdcMinor: over.outUsdcMinor ?? 1000n,
        owner: 'owner',
        messageHash: over.messageHash ?? null,
    },
    intent: {
        network: over.network ?? Network.DEVNET,
        destination: '5yASLjtNssGXDv6bR9e71WXKxRymDiUzbgkGPqkQNgRn',
    },
});

const PAST_WINDOW = () => new Date(Date.now() - WINDOW_MS - 1);

const chain = (
    byHash: Record<string, unknown>,
    referenceHistory: { signature: string; err: unknown }[] = [],
) => {
    const fetched: string[] = [];
    const connection = {
        getTransaction: (signature: string) => {
            fetched.push(signature);
            return Promise.resolve(byHash[signature] ?? null);
        },
        getSignaturesForAddress: () => Promise.resolve(referenceHistory),
    } as unknown as Connection;
    return Object.assign(connection, { fetched });
};

const inspector = () =>
    new PaymentInspectorService(
        new ConfigService({ VERIFY_WINDOW_MS: WINDOW_MS }),
    );

describe('PaymentInspectorService', () => {
    beforeEach(() => jest.spyOn(Logger.prototype, 'warn').mockImplementation());
    afterEach(() => jest.restoreAllMocks());

    it('confirms a full transfer and books the quoted USDC', async () => {
        const outcome = await inspector().inspect(
            chain({ [USDC.signature]: USDC.tx }),
            payment(),
        );

        expect(outcome).toMatchObject({
            status: PaymentStatus.CONFIRMED,
            signature: USDC.signature,
            inBaseUnits: 1000n,
            usdcDeltaMinor: 1000n,
        });
    });

    it('marks a short transfer SHORT and counts its USDC pro-rata, rounded down', async () => {
        const outcome = await inspector().inspect(
            chain({ [USDC.signature]: USDC.tx }),
            payment({ inBaseUnits: 3000n, outUsdcMinor: 2000n }),
        );

        // 1000 of 3000 quoted base units → floor(1000 × 2000 / 3000) = 666
        expect(outcome).toMatchObject({
            status: PaymentStatus.SHORT,
            usdcDeltaMinor: 666n,
        });
    });

    describe('sponsored devnet USDC (the buyer also repays the relayer)', () => {
        // The vendor received exactly 1000; the buyer sent 1000 + 51 reimbursement (inBaseUnits).
        it('confirms the vendor getting exactly the bill, crediting the bill', async () => {
            const outcome = await inspector().inspect(
                chain({ [USDC.signature]: USDC.tx }),
                payment({
                    inBaseUnits: 1051n,
                    outUsdcMinor: 1000n,
                    messageHash: 'hash',
                }),
            );

            expect(outcome).toMatchObject({
                status: PaymentStatus.CONFIRMED,
                inBaseUnits: 1000n,
                usdcDeltaMinor: 1000n,
            });
        });

        it('marks the vendor 1 unit short SHORT, pro-rata on what the vendor is owed', async () => {
            const outcome = await inspector().inspect(
                chain({ [USDC.signature]: USDC.tx }),
                payment({
                    inBaseUnits: 1052n,
                    outUsdcMinor: 1001n,
                    messageHash: 'hash',
                }),
            );

            // floor(1000 × 1001 / 1001) = 1000; against inBaseUnits it would be 951.
            expect(outcome).toMatchObject({
                status: PaymentStatus.SHORT,
                usdcDeltaMinor: 1000n,
            });
        });
    });

    it('marks a transaction without the quote reference UNMATCHED', async () => {
        const outcome = await inspector().inspect(
            chain({ [USDC.signature]: USDC.tx }),
            payment({
                reference: '9B5XszUGdMaxCZ7uSQhPzdks5ZQSmWxrmzCSvtJ6Ns6g',
            }),
        );

        expect(outcome).toEqual({
            status: PaymentStatus.UNMATCHED,
            signature: USDC.signature,
        });
    });

    it('marks a transaction that failed on-chain FAILED, not UNMATCHED', async () => {
        const failed = recorded('devnet-usdc-transfer', (f) => {
            f.meta.err = { InstructionError: [2, { Custom: 1 }] };
        });
        const outcome = await inspector().inspect(
            chain({ [USDC.signature]: failed.tx }),
            payment(),
        );

        expect(outcome).toEqual({
            status: PaymentStatus.FAILED,
            signature: USDC.signature,
        });
    });

    it('keeps waiting inside the window when the recorded signature has not landed', async () => {
        expect(await inspector().inspect(chain({}), payment())).toBeNull();
    });

    it('marks a recorded signature never seen on-chain FAILED once the window has passed', async () => {
        const outcome = await inspector().inspect(
            chain({}),
            payment({ submittedAt: PAST_WINDOW() }),
        );

        expect(outcome).toEqual({ status: PaymentStatus.FAILED });
    });

    describe('without a recorded signature', () => {
        it('skips failed and unrelated transactions carrying the reference and takes the one that pays', async () => {
            const c = chain(
                {
                    [UNRELATED.signature]: UNRELATED.tx,
                    [USDC.signature]: USDC.tx,
                },
                [
                    {
                        signature: 'failed-spam',
                        err: { InstructionError: [0, 'Custom'] },
                    },
                    { signature: UNRELATED.signature, err: null },
                    { signature: USDC.signature, err: null },
                ],
            );

            const outcome = await inspector().inspect(
                c,
                payment({ signature: null }),
            );

            expect(outcome).toMatchObject({
                status: PaymentStatus.CONFIRMED,
                signature: USDC.signature,
            });
            expect(c.fetched).not.toContain('failed-spam');
        });

        it('waits inside the window when only non-paying transactions carry the reference', async () => {
            const c = chain({ [UNRELATED.signature]: UNRELATED.tx }, [
                { signature: UNRELATED.signature, err: null },
            ]);

            expect(
                await inspector().inspect(c, payment({ signature: null })),
            ).toBeNull();
        });

        it('after the window, reports the non-paying transaction UNMATCHED', async () => {
            const c = chain({ [UNRELATED.signature]: UNRELATED.tx }, [
                { signature: UNRELATED.signature, err: null },
            ]);

            const outcome = await inspector().inspect(
                c,
                payment({ signature: null, submittedAt: PAST_WINDOW() }),
            );

            expect(outcome).toEqual({
                status: PaymentStatus.UNMATCHED,
                signature: UNRELATED.signature,
            });
        });

        it('after the window with nothing on-chain, reports FAILED', async () => {
            const outcome = await inspector().inspect(
                chain({}),
                payment({ signature: null, submittedAt: PAST_WINDOW() }),
            );

            expect(outcome).toEqual({ status: PaymentStatus.FAILED });
        });
    });

    describe('MAINNET', () => {
        // The same real transfer, read as if its token were mainnet USDC (the swap's output).
        const asMainnetUsdc = recorded('devnet-usdc-transfer', (f) => {
            for (const b of [
                ...f.meta.preTokenBalances,
                ...f.meta.postTokenBalances,
            ]) {
                b.mint = USDC_MINT[Network.MAINNET];
            }
        });

        it('compares the USDC delta with the quoted USDC, not the input token amount', async () => {
            const outcome = await inspector().inspect(
                chain({ [USDC.signature]: asMainnetUsdc.tx }),
                payment({
                    network: Network.MAINNET,
                    inBaseUnits: 5_000_000n,
                    outUsdcMinor: 1000n,
                }),
            );

            expect(outcome).toMatchObject({
                status: PaymentStatus.CONFIRMED,
                usdcDeltaMinor: 1000n,
            });
            expect(outcome).not.toHaveProperty('inBaseUnits');
        });

        it('books the actual USDC delta of a short swap', async () => {
            const outcome = await inspector().inspect(
                chain({ [USDC.signature]: asMainnetUsdc.tx }),
                payment({
                    network: Network.MAINNET,
                    inBaseUnits: 5_000_000n,
                    outUsdcMinor: 1500n,
                }),
            );

            expect(outcome).toMatchObject({
                status: PaymentStatus.SHORT,
                usdcDeltaMinor: 1000n,
            });
        });
    });
});
