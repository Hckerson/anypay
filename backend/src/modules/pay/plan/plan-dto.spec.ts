import { SafetyLevel } from '../../../common/enums/market';
import { PLAN_SKIPPED_LIMIT } from '../../../common/enums/plan';
import type { MixHolding } from '../../../lib/mix';
import { toSkippedDtos } from './plan-dto';

const holding = (
    mint: string,
    value: bigint,
    safety: SafetyLevel | null,
): MixHolding => ({
    mint,
    decimals: 6,
    balanceBaseUnits: value,
    priceUsdScaled: 10n ** 12n,
    valueUsdMicro: value,
    safety,
});

describe('toSkippedDtos', () => {
    it('lists only RISKY holdings, most valuable first, capped at PLAN_SKIPPED_LIMIT', () => {
        const risky = Array.from({ length: PLAN_SKIPPED_LIMIT + 2 }, (_, i) =>
            holding(`R${i}`, BigInt(i + 1) * 1_000_000n, SafetyLevel.RISKY),
        );
        const others = [
            holding('Safe', 99_000_000n, SafetyLevel.SAFE),
            holding('Unknown', 98_000_000n, SafetyLevel.UNKNOWN),
            holding('Unassessed', 97_000_000n, null),
        ];

        const skipped = toSkippedDtos(
            [...others, ...risky],
            new Map(),
            new Map(),
        );

        expect(skipped.map((s) => s.mint)).toEqual(
            risky
                .map((h) => h.mint)
                .reverse()
                .slice(0, PLAN_SKIPPED_LIMIT),
        );
        expect(skipped.every((s) => s.level === SafetyLevel.RISKY)).toBe(true);
    });
});
