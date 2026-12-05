import { DEFAULT_RETRY_AFTER_SECONDS } from '../common/enums/external';

/**
 * Seconds to wait after an upstream 429. Reads `Retry-After` (seconds or HTTP date),
 * then an epoch-seconds reset header, then falls back to the default. Never below 1.
 */
export const retryAfterSeconds = (
    retryAfter: string | null,
    resetEpochSeconds: string | null,
    nowMs: number,
): number => {
    const candidates = [
        retryAfter === null ? NaN : Number(retryAfter),
        retryAfter === null ? NaN : (Date.parse(retryAfter) - nowMs) / 1000,
        resetEpochSeconds === null
            ? NaN
            : Number(resetEpochSeconds) - nowMs / 1000,
    ];
    const seconds = candidates.find((value) => Number.isFinite(value));
    return seconds === undefined
        ? DEFAULT_RETRY_AFTER_SECONDS
        : Math.max(1, Math.ceil(seconds));
};
