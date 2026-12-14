import { STATS_COPY } from "@/lib/stats/constants";
import { longLabel } from "@/lib/stats/period";
import type { SignupStats } from "@/lib/types/stats";

const totalOf = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

export const trendSummary = ({ period, points }: SignupStats, fmt: Intl.NumberFormat): string => {
    const totals = points.map((point) => totalOf(point.values));
    if (totals.every((total) => total === 0)) return STATS_COPY.allZero[period];
    const first = points[0];
    const last = points[points.length - 1];
    const peakIndex = totals.indexOf(Math.max(...totals));
    return STATS_COPY.trend(
        longLabel(period, first.key),
        longLabel(period, last.key),
        fmt.format(totals[0]),
        fmt.format(totals[totals.length - 1]),
        fmt.format(totals[peakIndex]),
        longLabel(period, points[peakIndex].key),
    );
};
