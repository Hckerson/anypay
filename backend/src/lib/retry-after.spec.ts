import { retryAfterSeconds } from './retry-after';
import { DEFAULT_RETRY_AFTER_SECONDS } from '../common/enums/external';

const NOW = Date.UTC(2026, 11, 5, 12, 0, 0);

describe('retryAfterSeconds', () => {
    it('reads Retry-After given in seconds', () => {
        expect(retryAfterSeconds('7', null, NOW)).toBe(7);
    });

    it('reads Retry-After given as an HTTP date', () => {
        const date = new Date(NOW + 30_000).toUTCString();
        expect(retryAfterSeconds(date, null, NOW)).toBe(30);
    });

    it('falls back to the epoch reset header', () => {
        expect(retryAfterSeconds(null, String(NOW / 1000 + 12), NOW)).toBe(12);
    });

    it('falls back to the default when nothing is usable', () => {
        expect(retryAfterSeconds('soon', null, NOW)).toBe(
            DEFAULT_RETRY_AFTER_SECONDS,
        );
    });

    it('never asks for less than one second', () => {
        expect(retryAfterSeconds('0', null, NOW)).toBe(1);
        expect(retryAfterSeconds(null, String(NOW / 1000 - 5), NOW)).toBe(1);
    });
});
