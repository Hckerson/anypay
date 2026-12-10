export const STATS_CACHE_TTL_SECONDS = 30;

export const STATS_CACHE_VERSION_KEY = 'stats:users:version';

export const THROTTLE_TTL_MS = 60_000;

export const DEFAULT_THROTTLE_LIMIT = 100;

export const AUTH_THROTTLE_LIMIT = 10;

export const RPC_THROTTLE_LIMIT = 60;

/** Deadline for a Redis lock call; past it the in-process lock takes over, so a dead host never stalls a request. */
export const LOCK_REDIS_TIMEOUT_MS = 500;

/** Above this many in-memory entries, acquiring a lock first prunes the expired ones. */
export const MEMORY_SWEEP_THRESHOLD = 1_000;

/** Headers Vercel's edge sets to the caller's IP (first one present wins); trusted only on Vercel. */
export const VERCEL_CLIENT_IP_HEADERS: readonly string[] = [
    'x-vercel-forwarded-for',
    'x-real-ip',
];

/** Deadline for a best-effort cache read or write; past it the cache counts as a miss. */
export const CACHE_TIMEOUT_MS = 500;
