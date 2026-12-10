import { MIX_CANDIDATE_LIMIT } from '../common/enums/checkout';
import { SAFETY_RANK, SafetyLevel } from '../common/enums/market';
import { type MixHolding, legInput, maxOut, sets, sum } from './mix-sizing';

export { type MixHolding, legInput, maxOut } from './mix-sizing';

/**
 * The dust-plan picker, with no I/O: which holdings pay a bill together, and how much USDC
 * each leg swaps out. Each leg is its own transaction, so each carries an overhead (the
 * sponsor's reimbursement; 0 unsponsored) on top of its share of the bill: legs[0] carries
 * `firstLegOverheadUsdcMinor` (fees + the shared account rent), every other leg `legOverheadUsdcMinor`.
 */
export interface MixInput {
    holdings: readonly MixHolding[];
    /** The bill, USDC minor units. */
    targetUsdcMinor: bigint;
    maxLegs: number;
    /** Every leg after the first (fees only). */
    legOverheadUsdcMinor: bigint;
    /** legs[0] (fees + shared rent); defaults to legOverheadUsdcMinor. */
    firstLegOverheadUsdcMinor?: bigint;
    /** The builder's swap input pad; a direct USDC leg is not padded. */
    padBps: number;
    /** Mints that failed routing or simulation. */
    exclude?: ReadonlySet<string>;
}

export interface MixLeg {
    mint: string;
    /** This leg's share of the bill plus its overhead. */
    outUsdcMinor: bigint;
    /** Spot input for outUsdcMinor, padded like the builder: what the funding check sizes. */
    inBaseUnitsEstimate: bigint;
}

export interface MixPlan {
    /** Spending order. */
    legs: MixLeg[];
    /** 0n = covered: Σ out = target + first + (legs − 1) × overhead. Otherwise what's unpaid. */
    shortUsdcMinor: bigint;
}

interface Source {
    h: MixHolding;
    rank: number;
    /** The most USDC this holding can swap out (padded input within its balance). */
    cap: bigint;
}

/** Safest first (worst level, then total), then the tightest fit, so dust is spent before large holdings. */
const better = (a: Source[], b: Source[]): boolean => {
    const key = (s: Source[]) => [
        BigInt(Math.max(...s.map((x) => x.rank))),
        BigInt(s.reduce((t, x) => t + x.rank, 0)),
        sum(s.map((x) => x.cap)),
    ];
    const [ka, kb] = [key(a), key(b)];
    const i = ka.findIndex((v, j) => v !== kb[j]);
    return i !== -1 && ka[i] < kb[i];
};

const byCapDesc = (a: Source, b: Source) =>
    a.cap === b.cap ? a.h.mint.localeCompare(b.h.mint) : a.cap > b.cap ? -1 : 1;

/** Shares of the bill in leg order: the largest holding leads and carries the first-leg overhead. */
const shares = (set: Source[], first: bigint, other: bigint) =>
    [...set].sort(byCapDesc).map((s, i) => ({
        s,
        overhead: i ? other : first,
        share: s.cap - (i ? other : first),
    }));

const feasible = (legs: ReturnType<typeof shares>) =>
    legs.every((l) => l.share > 0n);

const toLegs = (
    legs: ReturnType<typeof shares>,
    target: bigint,
    padBps: number,
): MixLeg[] => {
    let left = target;
    return legs
        .map(({ s, overhead, share }) => {
            const part = share < left ? share : left;
            left -= part;
            return { h: s.h, part, out: part + overhead };
        })
        .filter((l) => l.part > 0n)
        .map(({ h, out }) => ({
            mint: h.mint,
            outUsdcMinor: out,
            inBaseUnitsEstimate: legInput(h, out, padBps),
        }));
};

/**
 * The fewest legs (≤ maxLegs) that cover the bill; among those, the safest, then the tightest.
 * RISKY, unassessed (null) and excluded mints are never used, and a holding that can't carry the first-leg
 * overhead is never legs[0]. Short when no such set exists: then the largest maxLegs
 * holdings, spent in full, and what they leave unpaid.
 */
export const pickMix = (input: MixInput): MixPlan => {
    const {
        targetUsdcMinor: target,
        legOverheadUsdcMinor: other,
        padBps,
    } = input;
    const first = input.firstLegOverheadUsdcMinor ?? other;
    if (target <= 0n) return { legs: [], shortUsdcMinor: 0n };
    const sources: Source[] = input.holdings
        .filter(
            (h): h is MixHolding & { safety: SafetyLevel } =>
                h.safety !== null &&
                h.safety !== SafetyLevel.RISKY &&
                !input.exclude?.has(h.mint),
        )
        .map((h) => ({
            h,
            rank: SAFETY_RANK[h.safety],
            cap: maxOut(h, padBps),
        }))
        .filter((s) => s.cap > other)
        .sort(byCapDesc)
        .slice(0, MIX_CANDIDATE_LIMIT);
    for (let k = 1; k <= Math.min(input.maxLegs, sources.length); k++) {
        let best: Source[] | null = null;
        for (const set of sets(sources, k)) {
            const legs = shares(set, first, other);
            if (!feasible(legs) || sum(legs.map((l) => l.share)) < target)
                continue;
            if (!best || better(set, best)) best = set;
        }
        if (best) {
            return {
                legs: toLegs(shares(best, first, other), target, padBps),
                shortUsdcMinor: 0n,
            };
        }
    }
    const largest = shares(sources.slice(0, input.maxLegs), first, other);
    if (!feasible(largest)) return { legs: [], shortUsdcMinor: target };
    const paid = sum(largest.map((l) => l.share));
    return {
        legs: toLegs(largest, paid, padBps),
        shortUsdcMinor: target - paid,
    };
};
