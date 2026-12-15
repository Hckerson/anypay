import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { ReadinessService } from '../observability/readiness.service';
import { LOCK_REDIS_TIMEOUT_MS, MEMORY_SWEEP_THRESHOLD } from '../enums/cache';
import { withTimeout } from '../../lib/with-timeout';

// Deletes the key only while it still holds this caller's token.
const RELEASE_IF_OWNER =
    "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

interface MemoryEntry {
    value: string;
    expiresAt: number | null;
}

@Injectable()
export class CacheService implements OnModuleDestroy {
    private readonly logger = new Logger(CacheService.name);
    private readonly redis: Redis | null;
    private readonly memory = new Map<string, MemoryEntry>();
    private lockFallbackNoted = false;
    private redisErrorNoted = false;

    constructor(config: ConfigService, readiness: ReadinessService) {
        const redisUrl = config.get<string>('REDIS_URL');
        if (redisUrl) {
            this.redis = new Redis(redisUrl, {
                maxRetriesPerRequest: 2,
                enableReadyCheck: true,
            });
            // The message carries host:port, so only name and code are logged, once per outage.
            this.redis.on('error', (err: NodeJS.ErrnoException) => {
                if (this.redisErrorNoted) return;
                this.redisErrorNoted = true;
                this.logger.warn(
                    `Redis error: ${err.name}${err.code ? ` (${err.code})` : ''}`,
                );
            });
            this.redis.on('ready', () => {
                this.redisErrorNoted = false;
            });
            readiness.register('redis', async () => {
                await this.redis?.ping();
            });
        } else {
            this.redis = null;
        }
    }

    getRedisClient(): Redis | null {
        return this.redis;
    }

    async getJson<T>(key: string): Promise<T | null> {
        const raw = await this.getRaw(key);
        if (raw === null) return null;
        try {
            return JSON.parse(raw) as T;
        } catch {
            return null;
        }
    }

    async setJson<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
        const serialized = JSON.stringify(value);
        if (this.redis) {
            await this.redis.set(key, serialized, 'EX', ttlSeconds);
            return;
        }
        this.memory.set(key, {
            value: serialized,
            expiresAt: Date.now() + ttlSeconds * 1000,
        });
    }

    /** Reads and deletes in one step (Redis GETDEL), so only one caller ever gets the value. */
    async takeJson<T>(key: string): Promise<T | null> {
        const raw = this.redis
            ? await this.redis.getdel(key)
            : this.takeMemory(key);
        if (raw === null) return null;
        try {
            return JSON.parse(raw) as T;
        } catch {
            return null;
        }
    }

    async getCounter(key: string): Promise<number> {
        const raw = await this.getRaw(key);
        const parsed = raw ? Number.parseInt(raw, 10) : 0;
        return Number.isNaN(parsed) ? 0 : parsed;
    }

    async incr(key: string): Promise<number> {
        if (this.redis) {
            return this.redis.incr(key);
        }
        const next = (await this.getCounter(key)) + 1;
        this.memory.set(key, { value: String(next), expiresAt: null });
        return next;
    }

    /**
     * Set-if-absent with expiry. Returns an owner token while this caller holds
     * the lock, or null when someone else does. If Redis is configured but failing,
     * the in-process lock takes over: lock users guard their writes, so a rare
     * double run across instances is harmless, while refusing would stop all work.
     */
    async acquireLock(key: string, ttlSeconds: number): Promise<string | null> {
        const token = randomUUID();
        if (this.redis) {
            try {
                const set = await withTimeout(
                    this.redis.set(key, token, 'EX', ttlSeconds, 'NX'),
                    LOCK_REDIS_TIMEOUT_MS,
                );
                this.lockFallbackNoted = false;
                return set === 'OK' ? token : null;
            } catch (error) {
                this.noteLockFallback(error);
            }
        }
        if (this.memory.size > MEMORY_SWEEP_THRESHOLD) this.pruneExpired();
        // No await between check and set: atomic within the process.
        if (this.readMemory(key) !== null) return null;
        this.memory.set(key, {
            value: token,
            expiresAt: Date.now() + ttlSeconds * 1000,
        });
        return token;
    }

    /** Releases only a lock this caller still owns (compare-and-delete), wherever it was taken. */
    async releaseLock(key: string, token: string): Promise<void> {
        if (this.redis) {
            try {
                await withTimeout(
                    this.redis.eval(RELEASE_IF_OWNER, 1, key, token),
                    LOCK_REDIS_TIMEOUT_MS,
                );
                this.lockFallbackNoted = false;
            } catch (error) {
                this.noteLockFallback(error);
            }
        }
        if (this.readMemory(key) === token) this.memory.delete(key);
    }

    async onModuleDestroy(): Promise<void> {
        if (this.redis) {
            await this.redis.quit();
        }
        this.memory.clear();
    }

    private async getRaw(key: string): Promise<string | null> {
        if (this.redis) {
            return this.redis.get(key);
        }
        return this.readMemory(key);
    }

    /** Logged once per outage; the next successful Redis lock call re-arms it. */
    private noteLockFallback(error: unknown): void {
        if (this.lockFallbackNoted) return;
        this.lockFallbackNoted = true;
        const reason = error instanceof Error ? error.name : 'unknown';
        this.logger.warn(
            `Redis lock failed (${reason}); using in-process locks`,
        );
    }

    private pruneExpired(): void {
        const now = Date.now();
        for (const [key, entry] of this.memory) {
            if (entry.expiresAt !== null && entry.expiresAt <= now) {
                this.memory.delete(key);
            }
        }
    }

    private takeMemory(key: string): string | null {
        const value = this.readMemory(key);
        this.memory.delete(key);
        return value;
    }

    private readMemory(key: string): string | null {
        const entry = this.memory.get(key);
        if (!entry) return null;
        if (entry.expiresAt !== null && entry.expiresAt <= Date.now()) {
            this.memory.delete(key);
            return null;
        }
        return entry.value;
    }
}
