import { SAFETY_RANK, SafetyLevel } from '../common/enums/market';

/** The fields ranking reads; anything else on the option rides along untouched. */
export interface Rankable {
    covers: boolean;
    safety: SafetyLevel | null;
    premiumBps: number | null;
    valueUsdMicro: bigint;
}

/** Not yet checked sorts with "Can't check": behind anything known safe, ahead of RISKY. */
const safetyRank = (level: SafetyLevel | null): number =>
    SAFETY_RANK[level ?? SafetyLevel.UNKNOWN];

const compare = (a: Rankable, b: Rankable): number => {
    if (a.covers !== b.covers) return a.covers ? -1 : 1;
    const safety = safetyRank(a.safety) - safetyRank(b.safety);
    if (safety !== 0) return safety;
    // BR-13 (G2): the routed cost decides, not the spot value. Unknown premium sorts last.
    if (a.premiumBps !== b.premiumBps) {
        if (a.premiumBps === null) return 1;
        if (b.premiumBps === null) return -1;
        return a.premiumBps - b.premiumBps;
    }
    return a.valueUsdMicro === b.valueUsdMicro
        ? 0
        : a.valueUsdMicro > b.valueUsdMicro
          ? -1
          : 1;
};

/**
 * Server-decided order (the client never re-ranks): tokens that cover the bill, then
 * safety (SAFE, CAUTION, unchecked, RISKY), then cheapest routed premium, then largest value.
 */
export const rankOptions = <T extends Rankable>(options: readonly T[]): T[] =>
    [...options].sort(compare);

/** The option to pre-focus: the best-ranked one that covers the bill and isn't RISKY. */
export const suggestedIndex = (ranked: readonly Rankable[]): number | null => {
    const index = ranked.findIndex(
        (o) => o.covers && o.safety !== SafetyLevel.RISKY,
    );
    return index === -1 ? null : index;
};

/** Holdings by descending value: the order the scan spends its detail budget in. */
export const byValueDesc = <T extends Pick<Rankable, 'valueUsdMicro'>>(
    items: readonly T[],
): T[] =>
    [...items].sort((a, b) =>
        a.valueUsdMicro === b.valueUsdMicro
            ? 0
            : a.valueUsdMicro > b.valueUsdMicro
              ? -1
              : 1,
    );
