import { Logger } from '@nestjs/common';
import {
    IntentStatus,
    PaymentStatus,
} from '../../../../generated/prisma/enums';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { CacheService } from '../../../common/cache/cache.service';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    STATUS_VERIFY_BUDGET_MS,
    STATUS_VERIFY_KEY_PREFIX,
    STATUS_VERIFY_TTL_SECONDS,
} from '../../../common/enums/checkout';
import { VerifierService } from '../verification/verifier.service';
import { StatusService } from './status.service';

const INTENT_ID = 'a0e5d0c8-0000-4000-8000-000000000001';
const PAYER = '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin';
const PAYMENT = {
    id: 'c2a7f2ea-0000-4000-8000-000000000003',
    status: PaymentStatus.CONFIRMED,
    signature: 'sig',
    submittedAt: new Date('2026-12-05T12:00:00.000Z'),
    usdcDeltaMinor: 6_129_033n,
    payer: PAYER,
};
const PENDING = {
    id: 'c2a7f2ea-0000-4000-8000-000000000004',
    status: PaymentStatus.PENDING,
    signature: null,
    submittedAt: new Date('2026-12-05T12:01:00.000Z'),
    usdcDeltaMinor: null,
    payer: null,
};
const PARTIAL = {
    status: IntentStatus.PARTIAL,
    usdcTargetMinor: 16_129_033n,
    usdcReceivedMinor: 6_129_033n,
    payments: [PAYMENT, PENDING],
};

const setup = ({
    intent = PARTIAL,
    verifyIntent = jest.fn().mockResolvedValue(undefined),
    acquireLock = jest.fn().mockResolvedValue('token'),
    findUnique = jest.fn().mockResolvedValue(intent),
}: {
    intent?: Record<string, unknown> | null;
    verifyIntent?: jest.Mock;
    acquireLock?: jest.Mock;
    findUnique?: jest.Mock;
} = {}) => {
    const service = new StatusService(
        { findUnique } as unknown as InvoiceRepo,
        { verifyIntent } as unknown as VerifierService,
        { acquireLock } as unknown as CacheService,
    );
    return { service, verifyIntent, acquireLock, findUnique };
};

describe('StatusService.status', () => {
    it('reports the remaining amount with each payment, its credit and payer', async () => {
        const { service } = setup();
        await expect(service.status(INTENT_ID)).resolves.toEqual({
            status: IntentStatus.PARTIAL,
            usdcTargetMinor: '16129033',
            usdcReceivedMinor: '6129033',
            remainingMinor: '10000000',
            payments: [{ ...PAYMENT, usdcDeltaMinor: '6129033' }, PENDING],
        });
    });

    it('never reports a negative remainder on an overpaid intent', async () => {
        const { service } = setup({
            intent: {
                ...PARTIAL,
                status: IntentStatus.PAID,
                usdcReceivedMinor: 16_129_034n,
            },
        });
        await expect(service.status(INTENT_ID)).resolves.toMatchObject({
            remainingMinor: '0',
        });
    });

    it('returns NOT_FOUND for an unknown intent without creating a throttle key', async () => {
        const { service, acquireLock, verifyIntent } = setup({ intent: null });
        await expect(service.status(INTENT_ID)).rejects.toMatchObject({
            code: PayErrorCode.NOT_FOUND,
        });
        expect(acquireLock).not.toHaveBeenCalled();
        expect(verifyIntent).not.toHaveBeenCalled();
    });
});

describe('StatusService verification on poll', () => {
    it('runs the verifier before reading, under a per-intent throttle key', async () => {
        const { service, verifyIntent, acquireLock } = setup();
        await service.status(INTENT_ID);
        expect(acquireLock).toHaveBeenCalledWith(
            `${STATUS_VERIFY_KEY_PREFIX}${INTENT_ID}`,
            STATUS_VERIFY_TTL_SECONDS,
        );
        expect(verifyIntent).toHaveBeenCalledWith(INTENT_ID);
    });

    it('skips the verifier while the interval has not elapsed', async () => {
        const { service, verifyIntent } = setup({
            acquireLock: jest.fn().mockResolvedValue(null),
        });
        await expect(service.status(INTENT_ID)).resolves.toMatchObject({
            status: IntentStatus.PARTIAL,
        });
        expect(verifyIntent).not.toHaveBeenCalled();
    });

    it('throttles repeated polls through a real set-if-absent cache', async () => {
        const held = new Set<string>();
        const acquireLock = jest.fn((key: string) =>
            Promise.resolve(held.has(key) ? null : (held.add(key), 'token')),
        );
        const { service, verifyIntent } = setup({ acquireLock });
        await service.status(INTENT_ID);
        await service.status(INTENT_ID);
        expect(verifyIntent).toHaveBeenCalledTimes(1);
    });

    it.each([
        [
            'the verifier throws',
            {
                verifyIntent: jest
                    .fn()
                    .mockRejectedValue(new Error('rpc down')),
            },
        ],
        [
            'the cache throws',
            {
                acquireLock: jest
                    .fn()
                    .mockRejectedValue(new Error('redis down')),
            },
        ],
    ])('still answers with status when %s', async (_, overrides) => {
        const { service } = setup(overrides);
        await expect(service.status(INTENT_ID)).resolves.toMatchObject({
            status: IntentStatus.PARTIAL,
        });
    });
});

describe('StatusService verification budget', () => {
    afterEach(() => jest.useRealTimers());

    it('answers with what verification just wrote when it finishes in time', async () => {
        const paid = {
            ...PARTIAL,
            status: IntentStatus.PAID,
            usdcReceivedMinor: 16_129_033n,
        };
        const findUnique = jest
            .fn()
            .mockResolvedValueOnce(PARTIAL)
            .mockResolvedValueOnce(paid);
        const { service } = setup({ findUnique });
        await expect(service.status(INTENT_ID)).resolves.toMatchObject({
            status: IntentStatus.PAID,
            remainingMinor: '0',
        });
        expect(findUnique).toHaveBeenCalledTimes(2);
    });

    it('reads once when the throttle skips verification', async () => {
        const { service, findUnique } = setup({
            acquireLock: jest.fn().mockResolvedValue(null),
        });
        await service.status(INTENT_ID);
        expect(findUnique).toHaveBeenCalledTimes(1);
    });

    it('answers from the database once STATUS_VERIFY_BUDGET_MS passes, leaving the run going', async () => {
        jest.useFakeTimers();
        let finish: () => void = () => undefined;
        const verifyIntent = jest.fn(
            () => new Promise<void>((resolve) => (finish = resolve)),
        );
        const { service, findUnique } = setup({ verifyIntent });
        const answer = service.status(INTENT_ID);
        await jest.advanceTimersByTimeAsync(STATUS_VERIFY_BUDGET_MS - 1);
        let settled = false;
        void answer.then(() => (settled = true));
        await Promise.resolve();
        expect(settled).toBe(false);
        await jest.advanceTimersByTimeAsync(1);
        await expect(answer).resolves.toMatchObject({
            status: IntentStatus.PARTIAL,
        });
        expect(findUnique).toHaveBeenCalledTimes(1);
        finish();
    });

    it('logs a run that fails after the budget', async () => {
        jest.useFakeTimers();
        let fail: (error: Error) => void = () => undefined;
        const verifyIntent = jest.fn(
            () => new Promise<void>((_, reject) => (fail = reject)),
        );
        const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
        const { service } = setup({ verifyIntent });
        const answer = service.status(INTENT_ID);
        await jest.advanceTimersByTimeAsync(STATUS_VERIFY_BUDGET_MS);
        await answer;
        warn.mockClear();
        fail(new RangeError('rpc down'));
        await jest.advanceTimersByTimeAsync(0);
        expect(warn).toHaveBeenCalledWith(
            `verify ${INTENT_ID} skipped: RangeError`,
        );
        warn.mockRestore();
    });
});
