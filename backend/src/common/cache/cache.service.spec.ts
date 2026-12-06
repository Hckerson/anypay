import { Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { ReadinessService } from '../observability/readiness.service';
import { CacheService } from './cache.service';
import { LOCK_REDIS_TIMEOUT_MS, MEMORY_SWEEP_THRESHOLD } from '../enums/cache';

const mockRedisSet = jest.fn();
const mockRedisEval = jest.fn();
const mockRedisOn = jest.fn();
jest.mock('ioredis', () => ({
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
        on: mockRedisOn,
        set: mockRedisSet,
        eval: mockRedisEval,
    })),
}));

const createMemoryCache = (redisUrl?: string) => {
    const config = {
        get: jest.fn().mockReturnValue(redisUrl),
    } as unknown as ConfigService;
    const register = jest.fn();
    const readiness = { register } as unknown as ReadinessService;
    return { cache: new CacheService(config, readiness), register };
};

describe('CacheService (in-memory fallback)', () => {
    it('stores and retrieves JSON values until TTL expires', async () => {
        jest.useFakeTimers({ now: new Date('2026-01-01T00:00:00.000Z') });
        try {
            const { cache, register } = createMemoryCache();

            expect(register).not.toHaveBeenCalled();
            expect(await cache.getJson('missing')).toBeNull();

            await cache.setJson('stats:1', { total: 42 }, 10);
            expect(await cache.getJson<{ total: number }>('stats:1')).toEqual({
                total: 42,
            });

            jest.advanceTimersByTime(10_001);
            expect(await cache.getJson('stats:1')).toBeNull();
        } finally {
            jest.useRealTimers();
        }
    });

    it('tracks monotonic counters for versioned invalidation', async () => {
        const { cache } = createMemoryCache();

        expect(await cache.getCounter('stats:version')).toBe(0);
        expect(await cache.incr('stats:version')).toBe(1);
        expect(await cache.incr('stats:version')).toBe(2);
        expect(await cache.getCounter('stats:version')).toBe(2);
    });
});

describe('CacheService locks (in-memory fallback)', () => {
    it('grants a lock to one caller until it expires', async () => {
        jest.useFakeTimers({ now: new Date('2026-01-01T00:00:00.000Z') });
        try {
            const { cache } = createMemoryCache();

            const token = await cache.acquireLock('lock:a', 30);
            expect(token).toEqual(expect.any(String));
            expect(await cache.acquireLock('lock:a', 30)).toBeNull();

            jest.advanceTimersByTime(30_001);
            expect(await cache.acquireLock('lock:a', 30)).toEqual(
                expect.any(String),
            );
        } finally {
            jest.useRealTimers();
        }
    });

    it('lets only one of two simultaneous callers in', async () => {
        const { cache } = createMemoryCache();

        const tokens = await Promise.all([
            cache.acquireLock('lock:a', 30),
            cache.acquireLock('lock:a', 30),
        ]);

        expect(tokens.filter((t) => t !== null)).toHaveLength(1);
    });

    it('releases only for the owner token', async () => {
        const { cache } = createMemoryCache();
        const token = (await cache.acquireLock('lock:a', 30)) as string;

        await cache.releaseLock('lock:a', 'someone-else');
        expect(await cache.acquireLock('lock:a', 30)).toBeNull();

        await cache.releaseLock('lock:a', token);
        expect(await cache.acquireLock('lock:a', 30)).toEqual(
            expect.any(String),
        );
    });
});

describe('CacheService locks (Redis)', () => {
    beforeEach(() => {
        mockRedisSet.mockReset();
        mockRedisEval.mockReset();
    });

    it('acquires with SET NX EX and a fresh owner token', async () => {
        mockRedisSet.mockResolvedValue('OK');
        const { cache } = createMemoryCache('redis://cache.test:6379');

        const token = await cache.acquireLock('lock:a', 30);

        expect(token).toEqual(expect.any(String));
        expect(mockRedisSet).toHaveBeenCalledWith(
            'lock:a',
            token,
            'EX',
            30,
            'NX',
        );
    });

    it('answers null when the key is already held', async () => {
        mockRedisSet.mockResolvedValue(null);
        const { cache } = createMemoryCache('redis://cache.test:6379');

        expect(await cache.acquireLock('lock:a', 30)).toBeNull();
    });

    it('releases with a compare-and-delete script bound to the token', async () => {
        mockRedisEval.mockResolvedValue(1);
        const { cache } = createMemoryCache('redis://cache.test:6379');

        await cache.releaseLock('lock:a', 'token-1');

        const [script, keys, key, token] = mockRedisEval.mock.calls[0] as [
            string,
            number,
            string,
            string,
        ];
        expect(script).toContain("redis.call('get', KEYS[1]) == ARGV[1]");
        expect([keys, key, token]).toEqual([1, 'lock:a', 'token-1']);
    });
});

describe('CacheService locks (Redis failing)', () => {
    beforeEach(() => {
        mockRedisSet
            .mockReset()
            .mockRejectedValue(new Error('connect ECONNREFUSED'));
        mockRedisEval
            .mockReset()
            .mockRejectedValue(new Error('connect ECONNREFUSED'));
    });
    afterEach(() => jest.restoreAllMocks());

    it('falls back to the in-process lock instead of refusing everyone', async () => {
        jest.spyOn(Logger.prototype, 'warn').mockImplementation();
        const { cache } = createMemoryCache('redis://cache.test:6379');

        const token = await cache.acquireLock('lock:a', 30);
        expect(token).toEqual(expect.any(String));
        expect(await cache.acquireLock('lock:a', 30)).toBeNull();

        await cache.releaseLock('lock:a', token as string);
        expect(await cache.acquireLock('lock:a', 30)).toEqual(
            expect.any(String),
        );
    });

    it('logs the failure once per process, by error name only', async () => {
        const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
        const { cache } = createMemoryCache('redis://cache.test:6379');

        await cache.acquireLock('lock:a', 30);
        await cache.acquireLock('lock:b', 30);
        await cache.releaseLock('lock:a', 'x');

        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn.mock.calls[0][0]).toContain('Error');
        expect(warn.mock.calls[0][0]).not.toContain('ECONNREFUSED');
    });
});

describe('CacheService locks (Redis slow or flapping)', () => {
    const REDIS = 'redis://cache.test:6379';

    beforeEach(() => {
        mockRedisSet.mockReset();
        mockRedisEval.mockReset();
        mockRedisOn.mockReset();
    });
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('falls back to the in-process lock when Redis does not answer within the deadline', async () => {
        jest.useFakeTimers();
        jest.spyOn(Logger.prototype, 'warn').mockImplementation();
        mockRedisSet.mockReturnValue(new Promise(() => undefined));
        mockRedisEval.mockReturnValue(new Promise(() => undefined));
        const { cache } = createMemoryCache(REDIS);

        const acquiring = cache.acquireLock('lock:a', 30);
        await jest.advanceTimersByTimeAsync(LOCK_REDIS_TIMEOUT_MS);
        const token = await acquiring;
        expect(token).toEqual(expect.any(String));

        const releasing = cache.releaseLock('lock:a', token as string);
        await jest.advanceTimersByTimeAsync(LOCK_REDIS_TIMEOUT_MS);
        await releasing;
        mockRedisSet.mockRejectedValue(new Error('still down'));
        expect(await cache.acquireLock('lock:a', 30)).toEqual(
            expect.any(String),
        );
    });

    it('warns again for a second outage after Redis recovered in between', async () => {
        const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
        const { cache } = createMemoryCache(REDIS);

        mockRedisSet.mockRejectedValueOnce(new Error('down'));
        await cache.acquireLock('lock:a', 30);
        mockRedisSet.mockResolvedValueOnce('OK');
        await cache.acquireLock('lock:b', 30);
        mockRedisSet.mockRejectedValueOnce(new Error('down again'));
        await cache.acquireLock('lock:c', 30);

        expect(warn).toHaveBeenCalledTimes(2);
    });

    it('logs connection errors by name and code only, once per outage', () => {
        const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
        createMemoryCache(REDIS);
        const handler = (event: string) =>
            (
                mockRedisOn.mock.calls as [string, (arg?: unknown) => void][]
            ).find(([name]) => name === event)?.[1];
        const refused = Object.assign(
            new Error('connect ECONNREFUSED 10.0.0.7:6379'),
            { code: 'ECONNREFUSED' },
        );

        handler('error')?.(refused);
        handler('error')?.(refused);
        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn.mock.calls[0][0]).toBe('Redis error: Error (ECONNREFUSED)');

        handler('ready')?.();
        handler('error')?.(refused);
        expect(warn).toHaveBeenCalledTimes(2);
    });
});

describe('CacheService memory sweep', () => {
    it('prunes expired entries once the map passes the threshold', async () => {
        jest.useFakeTimers({ now: new Date('2026-01-01T00:00:00.000Z') });
        try {
            const { cache } = createMemoryCache();
            for (let i = 0; i <= MEMORY_SWEEP_THRESHOLD; i++) {
                await cache.acquireLock(`throttle:${i}`, 1);
            }
            const memory = (
                cache as unknown as { memory: Map<string, unknown> }
            ).memory;
            expect(memory.size).toBe(MEMORY_SWEEP_THRESHOLD + 1);

            jest.advanceTimersByTime(1_001);
            await cache.acquireLock('lock:fresh', 30);

            expect(memory.size).toBe(1);
        } finally {
            jest.useRealTimers();
        }
    });
});
