import { Test } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma/client';
import {
    IntentStatus,
    PaymentStatus,
} from '../../../../generated/prisma/enums';
import { RepoError } from '../../../common/errors/repo.error';
import {
    RECORD_NOT_FOUND,
    UNIQUE_VIOLATION,
} from '../../../common/enums/prisma';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { PaymentRepo } from '../../../common/repos/payment.repo';
import { ReceiptRepo } from '../../../common/repos/receipt.repo';
import { IntentSettlerService } from './intent-settler.service';

const TARGET = 1000n;
const COUNTED: PaymentStatus[] = [PaymentStatus.CONFIRMED, PaymentStatus.SHORT];
const SETTLEABLE: IntentStatus[] = [IntentStatus.OPEN, IntentStatus.PARTIAL];

const prismaFailure = (code: string) =>
    new RepoError(
        'Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        new Prisma.PrismaClientKnownRequestError('Prisma', {
            code,
            clientVersion: 'test',
        }),
    );

interface StoredPayment {
    id: string;
    signature: string;
    status: PaymentStatus;
    usdcDeltaMinor: bigint;
}

/**
 * A one-intent stand-in for Postgres that honours the guarded writes the settler relies on:
 * status-filtered updates miss with P2025 and the unique Receipt.intentId rejects a second receipt.
 */
const store = (
    payments: StoredPayment[],
    status: IntentStatus = IntentStatus.OPEN,
) => {
    const db = {
        status,
        usdcReceivedMinor: 0n,
        receipt: null as { signatures: string[]; overpayMinor: bigint } | null,
        payments,
    };
    // Each repo call yields once, like a round trip, so concurrent settles interleave.
    const tick = () => new Promise((resolve) => setImmediate(resolve));
    const statusMatches = (
        where: { status?: { in: string[] } },
        current: string,
    ) => !where.status || where.status.in.includes(current);

    const invoiceRepo = {
        findUnique: jest.fn(async () => {
            await tick();
            return {
                status: db.status,
                usdcTargetMinor: TARGET,
                receipt: db.receipt && {
                    signatures: [...db.receipt.signatures],
                },
                payments: db.payments
                    .filter((p) => COUNTED.includes(p.status))
                    .map(({ signature, usdcDeltaMinor }) => ({
                        signature,
                        usdcDeltaMinor,
                    })),
            };
        }),
        update: jest.fn(
            async ({
                where,
                data,
            }: {
                where: {
                    status: { in: string[] };
                    usdcReceivedMinor: { lt: bigint };
                };
                data: { status: IntentStatus; usdcReceivedMinor: bigint };
            }) => {
                await tick();
                if (
                    !statusMatches(where, db.status) ||
                    !(db.usdcReceivedMinor < where.usdcReceivedMinor.lt)
                ) {
                    throw prismaFailure(RECORD_NOT_FOUND);
                }
                Object.assign(db, data);
            },
        ),
    };
    const receiptRepo = {
        createWithIntentUpdate: jest.fn(
            async (
                intent: {
                    where: { status: { in: string[] } };
                    data: { status: IntentStatus; usdcReceivedMinor: bigint };
                },
                receipt: {
                    data: { signatures: string[]; overpayMinor: bigint };
                },
            ) => {
                await tick();
                if (!statusMatches(intent.where, db.status))
                    throw prismaFailure(RECORD_NOT_FOUND);
                if (db.receipt) throw prismaFailure(UNIQUE_VIOLATION);
                Object.assign(db, intent.data);
                db.receipt = receipt.data;
            },
        ),
    };
    const paymentRepo = {
        update: jest.fn(
            async ({
                where,
                data,
            }: {
                where: { id: string; status: { in: string[] } };
                data: { status: PaymentStatus };
            }) => {
                await tick();
                const row = db.payments.find((p) => p.id === where.id);
                if (!row || !statusMatches(where, row.status))
                    throw prismaFailure(RECORD_NOT_FOUND);
                row.status = data.status;
            },
        ),
    };
    return { db, invoiceRepo, receiptRepo, paymentRepo };
};

const settlerOver = async (s: ReturnType<typeof store>) => {
    const moduleRef = await Test.createTestingModule({
        providers: [
            IntentSettlerService,
            { provide: InvoiceRepo, useValue: s.invoiceRepo },
            { provide: ReceiptRepo, useValue: s.receiptRepo },
            { provide: PaymentRepo, useValue: s.paymentRepo },
        ],
    }).compile();
    return moduleRef.get(IntentSettlerService);
};

const confirmed = (id: string, usdcDeltaMinor: bigint): StoredPayment => ({
    id,
    signature: `sig_${id}`,
    status: PaymentStatus.CONFIRMED,
    usdcDeltaMinor,
});

const counted = (p: StoredPayment) => ({ id: p.id, signature: p.signature });

describe('IntentSettlerService', () => {
    it('INV-1 pays only when received ≥ target', async () => {
        const a = confirmed('a', 600n);
        const s = store([a]);
        const settler = await settlerOver(s);

        await settler.settle('int_1', counted(a));
        expect(s.db.status).toBe(IntentStatus.PARTIAL);
        expect(s.db.receipt).toBeNull();

        const b = confirmed('b', 400n);
        s.db.payments.push(b);
        await settler.settle('int_1', counted(b));
        expect(s.db.status).toBe(IntentStatus.PAID);
        expect(s.db.usdcReceivedMinor).toBe(TARGET);
        expect(s.db.receipt).toEqual({
            intentId: 'int_1',
            signatures: ['sig_a', 'sig_b'],
            overpayMinor: 0n,
        });
    });

    it('records the overpay on the receipt', async () => {
        const a = confirmed('a', 1200n);
        const s = store([a]);
        await (await settlerOver(s)).settle('int_1', counted(a));

        expect(s.db.receipt?.overpayMinor).toBe(200n);
    });

    it('counts a SHORT payment toward PARTIAL', async () => {
        const a = { ...confirmed('a', 666n), status: PaymentStatus.SHORT };
        const s = store([a]);
        await (await settlerOver(s)).settle('int_1', counted(a));

        expect(s.db).toMatchObject({
            status: IntentStatus.PARTIAL,
            usdcReceivedMinor: 666n,
        });
    });

    it('INV-5 concurrent verification writes one receipt', async () => {
        const a = confirmed('a', 1000n);
        const b = confirmed('b', 1000n);
        const s = store([a, b]);
        const settler = await settlerOver(s);

        await Promise.all([
            settler.settle('int_1', counted(a)),
            settler.settle('int_1', counted(b)),
        ]);

        expect(s.receiptRepo.createWithIntentUpdate).toHaveBeenCalledTimes(2);
        expect(s.db.status).toBe(IntentStatus.PAID);
        // Both were counted into the one receipt, so neither is a duplicate.
        expect(s.db.receipt?.signatures).toEqual(['sig_a', 'sig_b']);
        expect(s.db.payments.map((p) => p.status)).toEqual([
            PaymentStatus.CONFIRMED,
            PaymentStatus.CONFIRMED,
        ]);
    });

    it('two payments loaded under OPEN: the one settled after PAID becomes DUPLICATE', async () => {
        const a = confirmed('a', 1000n);
        const s = store([a]);
        const settler = await settlerOver(s);
        await settler.settle('int_1', counted(a));

        // B was read as PENDING while the intent was OPEN; it lands after A paid it.
        const b = confirmed('b', 1000n);
        s.db.payments.push(b);
        await settler.settle('int_1', counted(b));

        expect(s.db.receipt?.signatures).toEqual(['sig_a']);
        expect(b.status).toBe(PaymentStatus.DUPLICATE);
        expect(a.status).toBe(PaymentStatus.CONFIRMED);
    });

    it('marks the loser DUPLICATE when it reads OPEN but another run pays first', async () => {
        const a = confirmed('a', 1000n);
        const b = confirmed('b', 1000n);
        const s = store([a]);
        const settler = await settlerOver(s);
        // B's settle reads the intent while it is still OPEN, without A counted yet…
        s.invoiceRepo.findUnique.mockImplementationOnce(async () => {
            await new Promise((resolve) => setImmediate(resolve));
            return {
                status: IntentStatus.OPEN,
                usdcTargetMinor: TARGET,
                receipt: null,
                payments: [
                    {
                        signature: b.signature,
                        usdcDeltaMinor: b.usdcDeltaMinor,
                    },
                ],
            };
        });
        s.db.payments.push(b);
        // …then A pays it before B's PAID write lands.
        s.db.status = IntentStatus.PAID;
        s.db.receipt = { signatures: ['sig_a'], overpayMinor: 0n };

        await settler.settle('int_1', counted(b));

        expect(b.status).toBe(PaymentStatus.DUPLICATE);
        expect(s.db.receipt.signatures).toEqual(['sig_a']);
    });

    it('never lowers a PARTIAL total a concurrent run already raised', async () => {
        const a = confirmed('a', 300n);
        const s = store([a], IntentStatus.PARTIAL);
        s.db.usdcReceivedMinor = 700n;

        await (await settlerOver(s)).settle('int_1', counted(a));

        expect(s.db.usdcReceivedMinor).toBe(700n);
    });

    it('never moves an intent that is not OPEN or PARTIAL', async () => {
        const a = confirmed('a', 1000n);
        const s = store([a], IntentStatus.CANCELLED);
        await (await settlerOver(s)).settle('int_1', counted(a));

        expect(SETTLEABLE).not.toContain(s.db.status);
        expect(s.receiptRepo.createWithIntentUpdate).not.toHaveBeenCalled();
        expect(s.invoiceRepo.update).not.toHaveBeenCalled();
    });

    it('lets an unexpected write failure through', async () => {
        const a = confirmed('a', 1000n);
        const s = store([a]);
        const failure = new RepoError(
            'Failed',
            HttpStatus.INTERNAL_SERVER_ERROR,
        );
        s.receiptRepo.createWithIntentUpdate.mockRejectedValueOnce(failure);

        await expect(
            (await settlerOver(s)).settle('int_1', counted(a)),
        ).rejects.toBe(failure);
    });
});
