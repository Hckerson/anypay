import type { CounterStore } from './counter-store';

/**
 * A two-bucket sliding window over CounterStore: this bucket's total plus the previous
 * bucket's, weighted by how much of it the window still covers. No 2× burst at a bucket
 * boundary, as a fixed window allows. Rounds up, so a limit is never passed by rounding.
 */
export class SlidingWindow {
    constructor(
        private readonly counters: CounterStore,
        private readonly prefix: string,
        private readonly seconds: number,
    ) {}

    /** The weighted total for `id` now. */
    async read(id: string): Promise<number> {
        const at = this.at();
        const [current, previous] = await Promise.all([
            this.counters.read(this.key(id, at.bucket)),
            this.counters.read(this.key(id, at.bucket - 1)),
        ]);
        return current + Math.ceil(previous * at.weight);
    }

    /** Adds `amount` to this bucket and returns the weighted total after it. */
    async add(id: string, amount: number): Promise<number> {
        const at = this.at();
        const [current, previous] = await Promise.all([
            // Kept two windows: the next bucket still weighs this one.
            this.counters.increment(
                this.key(id, at.bucket),
                this.seconds * 2,
                amount,
            ),
            this.counters.read(this.key(id, at.bucket - 1)),
        ]);
        return current + Math.ceil(previous * at.weight);
    }

    /** Seconds until this bucket ends (the previous one then no longer counts). */
    retryAfter(): number {
        return this.seconds - (Math.floor(Date.now() / 1000) % this.seconds);
    }

    private at(): { bucket: number; weight: number } {
        const now = Date.now() / 1000;
        return {
            bucket: Math.floor(now / this.seconds),
            weight: 1 - (now % this.seconds) / this.seconds,
        };
    }

    private key(id: string, bucket: number): string {
        return `${this.prefix}:${id}:${bucket}`;
    }
}
