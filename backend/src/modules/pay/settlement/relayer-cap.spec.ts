import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CacheService } from '../../../common/cache/cache.service';
import { CounterStore } from '../../../common/cache/counter-store';
import { PayErrorCode } from '../../../common/enums/pay';
import { CACHE_TIMEOUT_MS } from '../../../common/enums/cache';
import {
    SPONSOR_CLAIM_POLL_MS,
    SPONSOR_CLAIM_REFUSED_SECONDS,
    SPONSOR_FAILURE_LIMIT,
    SPONSOR_WINDOW_SECONDS,
    SponsorClaim,
} from '../../../common/enums/sponsor';
import type { PayError } from '../../../common/errors/pay.error';
import { Network } from '../../../../generated/prisma/enums';
import { RelayerCap } from './relayer-cap';

const OWNER = 'Owner1111111111111111111111111111111111111';
const FEE = 10_000n;
// A bucket boundary, so tests can step through the sliding window.
const START = new Date(SPONSOR_WINDOW_SECONDS * 1000 * 500_000);

const memoryStore = () =>
    new CounterStore({ getRedisClient: () => null } as unknown as CacheService);

const capOf = (
    limit: number,
    store: CounterStore = memoryStore(),
    budget = 1_000_000_000,
) =>
    new RelayerCap(
        store,
        new ConfigService({
            SPONSOR_CAP_PER_HOUR: limit,
            SPONSOR_BUDGET_LAMPORTS_PER_HOUR: budget,
        }),
    );

const codeOf = (promise: Promise<unknown>) =>
    promise.then(
        () => 'ok',
        (e: unknown) => (e as PayError).code,
    );

/** Concurrent claims: a duplicate polls a pending claim, so the clock must move. */
const raced = async (...claims: Promise<unknown>[]) => {
    const codes = Promise.all(claims.map(codeOf));
    await jest.advanceTimersByTimeAsync(SPONSOR_CLAIM_POLL_MS * 4);
    return codes;
};

describe('RelayerCap', () => {
    beforeEach(() => {
        jest.useFakeTimers({ now: START });
        jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    });
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('allows the cap per wallet, then refuses with a retry hint', async () => {
        const cap = capOf(2);
        await cap.claim(Network.DEVNET, OWNER, 'q1', FEE);
        await cap.claim(Network.DEVNET, OWNER, 'q2', FEE);

        await expect(
            cap.claim(Network.DEVNET, OWNER, 'q3', FEE),
        ).rejects.toEqual(
            expect.objectContaining({
                code: PayErrorCode.RATE_LIMITED,
                retryAfter: expect.any(Number) as number,
            }),
        );
        expect(await codeOf(cap.assertUnder(Network.DEVNET, OWNER))).toBe(
            PayErrorCode.RATE_LIMITED,
        );
        expect(await codeOf(cap.assertUnder(Network.DEVNET, 'other'))).toBe(
            'ok',
        );
        expect(await codeOf(cap.assertUnder(Network.MAINNET, OWNER))).toBe(
            'ok',
        );
    });

    it('counts a quote once, so a retry of the same transaction always passes', async () => {
        const cap = capOf(1);
        await cap.claim(Network.DEVNET, OWNER, 'q1', FEE);

        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q1', FEE))).toBe(
            'ok',
        );
        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q2', FEE))).toBe(
            PayErrorCode.RATE_LIMITED,
        );
    });

    it('race, first ok: the duplicate proceeds, and the quote counts once', async () => {
        const cap = capOf(2);
        const codes = await raced(
            cap.claim(Network.DEVNET, OWNER, 'q1', FEE),
            cap.claim(Network.DEVNET, OWNER, 'q1', FEE),
        );

        expect(codes).toEqual(['ok', 'ok']);
        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q2', FEE))).toBe(
            'ok',
        );
        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q3', FEE))).toBe(
            PayErrorCode.RATE_LIMITED,
        );
    });

    it('race, first refused: a concurrent duplicate is refused the same way', async () => {
        const cap = capOf(1);
        await cap.claim(Network.DEVNET, OWNER, 'q1', FEE);

        const codes = await raced(
            cap.claim(Network.DEVNET, OWNER, 'q2', FEE),
            cap.claim(Network.DEVNET, OWNER, 'q2', FEE),
        );

        expect(codes).toEqual([
            PayErrorCode.RATE_LIMITED,
            PayErrorCode.RATE_LIMITED,
        ]);
    });

    it('race, budget refused: the duplicate is refused as unavailable too', async () => {
        const cap = capOf(10, memoryStore(), 5_000);
        const codes = await raced(
            cap.claim(Network.DEVNET, OWNER, 'q1', FEE),
            cap.claim(Network.DEVNET, OWNER, 'q1', FEE),
        );
        expect(codes).toEqual([
            PayErrorCode.SPONSOR_UNAVAILABLE,
            PayErrorCode.SPONSOR_UNAVAILABLE,
        ]);
    });

    it('a refusal is kept briefly, then a retry of that quote is checked afresh', async () => {
        const cap = capOf(10, memoryStore(), 15_000);
        await cap.claim(Network.DEVNET, OWNER, 'q1', FEE);
        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q2', FEE))).toBe(
            PayErrorCode.SPONSOR_UNAVAILABLE,
        );

        jest.advanceTimersByTime((SPONSOR_CLAIM_REFUSED_SECONDS + 1) * 1000);
        // Re-counted, not waved through: the budget is still spent.
        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q2', FEE))).toBe(
            PayErrorCode.SPONSOR_UNAVAILABLE,
        );
    });

    it('fails closed when a pending claim outlives the wait', async () => {
        const stuck = {
            markOnce: jest.fn().mockResolvedValue(false),
            read: jest.fn().mockResolvedValue(SponsorClaim.PENDING),
        } as unknown as CounterStore;
        const claiming = codeOf(
            capOf(10, stuck).claim(Network.DEVNET, OWNER, 'q1', FEE),
        );

        await jest.advanceTimersByTimeAsync(CACHE_TIMEOUT_MS + 100);

        expect(await claiming).toBe(PayErrorCode.SPONSOR_UNAVAILABLE);
    });

    it('checks at quote time without counting', async () => {
        const cap = capOf(1);
        await cap.assertUnder(Network.DEVNET, OWNER);
        await cap.assertUnder(Network.DEVNET, OWNER);

        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q1', FEE))).toBe(
            'ok',
        );
    });

    it('refuses a batch at quote time when its legs would pass the cap', async () => {
        const cap = capOf(10);
        for (let i = 0; i < 8; i++) {
            await cap.claim(Network.DEVNET, OWNER, `q${i}`, FEE);
        }

        expect(await codeOf(cap.assertUnder(Network.DEVNET, OWNER, 3))).toBe(
            PayErrorCode.RATE_LIMITED,
        );
        expect(await codeOf(cap.assertUnder(Network.DEVNET, OWNER, 2))).toBe(
            'ok',
        );
    });

    it('bounds total spend per network across wallets, whatever their caps', async () => {
        const cap = capOf(10, memoryStore(), 25_000);
        await cap.claim(Network.DEVNET, 'w1', 'q1', FEE);
        await cap.claim(Network.DEVNET, 'w2', 'q2', FEE);

        expect(await codeOf(cap.claim(Network.DEVNET, 'w3', 'q3', FEE))).toBe(
            PayErrorCode.SPONSOR_UNAVAILABLE,
        );
        expect(await codeOf(cap.claim(Network.MAINNET, 'w3', 'q4', FEE))).toBe(
            'ok',
        );
    });

    it('blocks a wallet for the window after SPONSOR_FAILURE_LIMIT on-chain failures', async () => {
        const cap = capOf(10);
        for (let i = 0; i < SPONSOR_FAILURE_LIMIT; i++) {
            await cap.recordFailure(Network.DEVNET, OWNER);
        }

        expect(await codeOf(cap.assertUnder(Network.DEVNET, OWNER))).toBe(
            PayErrorCode.RATE_LIMITED,
        );
        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q1', FEE))).toBe(
            PayErrorCode.RATE_LIMITED,
        );
        expect(await codeOf(cap.assertUnder(Network.DEVNET, 'other'))).toBe(
            'ok',
        );

        jest.advanceTimersByTime(SPONSOR_WINDOW_SECONDS * 2000);
        expect(await codeOf(cap.assertUnder(Network.DEVNET, OWNER))).toBe('ok');
    });

    it('slides: no fresh full cap right after a bucket boundary', async () => {
        const cap = capOf(4);
        jest.advanceTimersByTime((SPONSOR_WINDOW_SECONDS - 1) * 1000);
        for (let i = 0; i < 4; i++) {
            await cap.claim(Network.DEVNET, OWNER, `a${i}`, FEE);
        }
        jest.advanceTimersByTime(2_000); // the next bucket: a fixed window would reset here

        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'b0', FEE))).toBe(
            PayErrorCode.RATE_LIMITED,
        );

        jest.advanceTimersByTime((SPONSOR_WINDOW_SECONDS / 2) * 1000);
        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'b1', FEE))).toBe(
            'ok',
        );
    });

    it('fails closed when the counter store is down, but a failure record never throws', async () => {
        const fail = jest.fn().mockRejectedValue(new Error('ECONNREFUSED'));
        const down = {
            read: fail,
            increment: fail,
            markOnce: fail,
            put: fail,
        } as unknown as CounterStore;
        const cap = capOf(10, down);

        expect(await codeOf(cap.assertUnder(Network.DEVNET, OWNER))).toBe(
            PayErrorCode.SPONSOR_UNAVAILABLE,
        );
        expect(await codeOf(cap.claim(Network.DEVNET, OWNER, 'q1', FEE))).toBe(
            PayErrorCode.SPONSOR_UNAVAILABLE,
        );
        await expect(
            cap.recordFailure(Network.DEVNET, OWNER),
        ).resolves.toBeUndefined();
    });
});
