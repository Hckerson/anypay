import type { CacheService } from './cache.service';
import { CounterStore } from './counter-store';
import { CACHE_TIMEOUT_MS } from '../enums/cache';

const storeWith = (redis: unknown) =>
    new CounterStore({
        getRedisClient: () => redis,
    } as unknown as CacheService);

describe('CounterStore (in memory, no REDIS_URL)', () => {
    afterEach(() => jest.useRealTimers());

    it('counts within the window and starts over after it', async () => {
        jest.useFakeTimers({ now: new Date('2026-12-08T00:00:00Z') });
        const store = storeWith(null);

        expect(await store.increment('k', 60)).toBe(1);
        expect(await store.increment('k', 60)).toBe(2);
        expect(await store.read('k')).toBe(2);

        jest.advanceTimersByTime(60_001);
        expect(await store.read('k')).toBe(0);
        expect(await store.increment('k', 60)).toBe(1);
    });

    it('sets a marker only once; put overwrites it with a fresh expiry', async () => {
        jest.useFakeTimers({ now: new Date('2026-12-08T00:00:00Z') });
        const store = storeWith(null);
        expect(await store.markOnce('m', 60)).toBe(true);
        expect(await store.markOnce('m', 60)).toBe(false);
        await store.put('m', 3, 10);
        expect(await store.read('m')).toBe(3);
        jest.advanceTimersByTime(10_001);
        expect(await store.markOnce('m', 60)).toBe(true);
    });

    it('adds an amount, keeping the first expiry', async () => {
        const store = storeWith(null);
        expect(await store.increment('b', 60, 40_000)).toBe(40_000);
        expect(await store.increment('b', 60, 2_500)).toBe(42_500);
    });
});

describe('CounterStore (Redis)', () => {
    afterEach(() => jest.useRealTimers());

    it('adds with INCRBY and sets the expiry on a new key, atomically', async () => {
        const redis = { eval: jest.fn().mockResolvedValue(3) };
        expect(await storeWith(redis).increment('k', 60)).toBe(3);
        await storeWith(redis).increment('b', 60, 40_000);
        expect(redis.eval).toHaveBeenNthCalledWith(
            1,
            expect.stringContaining("redis.call('incrby', KEYS[1], ARGV[2])"),
            1,
            'k',
            60,
            1,
        );
        expect(redis.eval).toHaveBeenNthCalledWith(
            2,
            expect.stringContaining("redis.call('expire', KEYS[1], ARGV[1])"),
            1,
            'b',
            60,
            40_000,
        );
    });

    it('puts with SET EX', async () => {
        const redis = { set: jest.fn().mockResolvedValue('OK') };
        await storeWith(redis).put('m', 2, 3_600);
        expect(redis.set).toHaveBeenCalledWith('m', '2', 'EX', 3_600);
    });

    it('marks with SET NX EX', async () => {
        const redis = { set: jest.fn().mockResolvedValue(null) };
        expect(await storeWith(redis).markOnce('m', 60)).toBe(false);
        expect(redis.set).toHaveBeenCalledWith('m', '1', 'EX', 60, 'NX');
    });

    it('throws instead of falling back when Redis fails', async () => {
        const redis = { get: jest.fn().mockRejectedValue(new Error('down')) };
        await expect(storeWith(redis).read('k')).rejects.toThrow('down');
    });

    it('throws when Redis stalls past the deadline', async () => {
        jest.useFakeTimers();
        const redis = { get: jest.fn(() => new Promise(() => undefined)) };
        const reading = storeWith(redis).read('k');
        const settled = reading.catch((e: unknown) => e);

        await jest.advanceTimersByTimeAsync(CACHE_TIMEOUT_MS);

        expect(await settled).toEqual(
            expect.objectContaining({ name: 'TimeoutError' }),
        );
    });
});
