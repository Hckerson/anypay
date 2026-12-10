import { Injectable } from '@nestjs/common';
import { CACHE_TIMEOUT_MS, MEMORY_SWEEP_THRESHOLD } from '../enums/cache';
import { withTimeout } from '../../lib/with-timeout';
import { CacheService } from './cache.service';

// Adds ARGV[2] and starts the expiry when the key is new (no TTL yet), atomically.
const INCREMENT_WITH_TTL =
    "local n = redis.call('incrby', KEYS[1], ARGV[2]) if redis.call('ttl', KEYS[1]) < 0 then redis.call('expire', KEYS[1], ARGV[1]) end return n";

interface Entry {
    value: number;
    expiresAt: number;
}

/**
 * Expiring counters and markers for limits that must FAIL CLOSED. Unlike CacheService's
 * locks, a configured Redis that errors or stalls (past CACHE_TIMEOUT_MS) is thrown to the
 * caller, never silently swapped for process memory. Without REDIS_URL (local runs) the
 * counters live in process memory.
 */
@Injectable()
export class CounterStore {
    private readonly memory = new Map<string, Entry>();

    constructor(private readonly cache: CacheService) {}

    async read(key: string): Promise<number> {
        const redis = this.cache.getRedisClient();
        if (!redis) return this.readMemory(key);
        const raw = await withTimeout(redis.get(key), CACHE_TIMEOUT_MS);
        return raw === null ? 0 : Number.parseInt(raw, 10) || 0;
    }

    /** Adds `by` (default one) and returns the new total; the expiry starts with the first add. */
    async increment(key: string, ttlSeconds: number, by = 1): Promise<number> {
        const redis = this.cache.getRedisClient();
        if (!redis) {
            if (this.memory.size > MEMORY_SWEEP_THRESHOLD) this.prune();
            const value = this.readMemory(key) + by;
            const expiresAt =
                this.memory.get(key)?.expiresAt ??
                Date.now() + ttlSeconds * 1000;
            this.memory.set(key, { value, expiresAt });
            return value;
        }
        const count = await withTimeout(
            redis.eval(INCREMENT_WITH_TTL, 1, key, ttlSeconds, by),
            CACHE_TIMEOUT_MS,
        );
        return Number(count);
    }

    /** Sets a marker if absent; true when this call set it. */
    async markOnce(key: string, ttlSeconds: number): Promise<boolean> {
        const redis = this.cache.getRedisClient();
        if (!redis) {
            if (this.readMemory(key) > 0) return false;
            this.memory.set(key, {
                value: 1,
                expiresAt: Date.now() + ttlSeconds * 1000,
            });
            return true;
        }
        const set = await withTimeout(
            redis.set(key, '1', 'EX', ttlSeconds, 'NX'),
            CACHE_TIMEOUT_MS,
        );
        return set === 'OK';
    }

    /** Sets a key to `value` with a fresh expiry, whatever it held. */
    async put(key: string, value: number, ttlSeconds: number): Promise<void> {
        const redis = this.cache.getRedisClient();
        if (!redis) {
            this.memory.set(key, {
                value,
                expiresAt: Date.now() + ttlSeconds * 1000,
            });
            return;
        }
        await withTimeout(
            redis.set(key, String(value), 'EX', ttlSeconds),
            CACHE_TIMEOUT_MS,
        );
    }

    private prune(): void {
        for (const key of [...this.memory.keys()]) this.readMemory(key);
    }

    private readMemory(key: string): number {
        const entry = this.memory.get(key);
        if (!entry) return 0;
        if (entry.expiresAt <= Date.now()) {
            this.memory.delete(key);
            return 0;
        }
        return entry.value;
    }
}
