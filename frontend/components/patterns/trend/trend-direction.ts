import { formatPercent, formatSigned } from "@/lib/format";
import type { TrendDirection } from "@/lib/types/trend";

const defaultTrendFormatter = (value: number): string =>
    formatSigned(value / 100, (ratio) =>
        formatPercent(ratio, { maximumFractionDigits: 3 }),
    );

function getTrendDirection(value: number): TrendDirection {
    if (value > 0) return "up";
    if (value < 0) return "down";
    return "neutral";
}

export { defaultTrendFormatter, getTrendDirection };
