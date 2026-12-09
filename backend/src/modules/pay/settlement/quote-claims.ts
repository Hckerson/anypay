import type { CounterStore } from '../../../common/cache/counter-store';
import { CACHE_TIMEOUT_MS } from '../../../common/enums/cache';
import {
    SPONSOR_CLAIM_PENDING_SECONDS,
    SPONSOR_CLAIM_POLL_MS,
    SPONSOR_CLAIM_REFUSED_SECONDS,
    SPONSOR_QUOTE_KEY_PREFIX,
    SPONSOR_WINDOW_SECONDS,
    SponsorClaim,
} from '../../../common/enums/sponsor';

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** What a claim ended as. */
export type Decided =
    SponsorClaim.OK | SponsorClaim.CAPPED | SponsorClaim.UNAVAILABLE;

/**
 * Counts each quote once, also under concurrent submits: the first marks it PENDING, counts,
 * and records the decision; a duplicate waits (up to CACHE_TIMEOUT_MS) and follows it, so a
 * refused quote is never co-signed by a racing duplicate. A pending claim that outlives the
 * wait is UNAVAILABLE (fail closed). Store errors propagate to the caller's guard.
 */
export class QuoteClaims {
    constructor(private readonly counters: CounterStore) {}

    async once(
        quoteId: string,
        count: () => Promise<Decided>,
    ): Promise<Decided> {
        const key = `${SPONSOR_QUOTE_KEY_PREFIX}:${quoteId}`;
        const first = await this.counters.markOnce(
            key,
            SPONSOR_CLAIM_PENDING_SECONDS,
        );
        if (!first) return this.follow(key);
        const decided = await count();
        await this.counters.put(
            key,
            decided,
            decided === SponsorClaim.OK
                ? SPONSOR_WINDOW_SECONDS
                : SPONSOR_CLAIM_REFUSED_SECONDS,
        );
        return decided;
    }

    private async follow(key: string): Promise<Decided> {
        const deadline = Date.now() + CACHE_TIMEOUT_MS;
        for (;;) {
            const state = (await this.counters.read(key)) as SponsorClaim | 0;
            if (state !== SponsorClaim.PENDING && state !== 0) return state;
            // Expired mid-wait, or still pending at the bound: not knowable, so refused.
            if (state === 0 || Date.now() >= deadline) {
                return SponsorClaim.UNAVAILABLE;
            }
            await sleep(SPONSOR_CLAIM_POLL_MS);
        }
    }
}
