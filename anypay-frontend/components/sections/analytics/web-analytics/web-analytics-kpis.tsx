"use client";

import type { BlockStateProps } from "@/components/patterns/block-state";
import {
    type DateRangePreset,
    getPreset,
} from "@/components/patterns/dashboard-header";
import { StatGroup2 } from "@/components/sections/analytics/stat-group-02";
import { kpiComparison } from "@/lib/analytics/constants";
import { formatPercent } from "@/lib/format";
import type { KpiSeries } from "@/lib/types/web-analytics";

interface WebAnalyticsKpisProps extends BlockStateProps {
    compare: boolean;
    empty: boolean;
    metrics: KpiSeries[];
    preset: DateRangePreset;
}

const asPercent = (value: number) => formatPercent(value / 100);

export function WebAnalyticsKpis({
    compare,
    empty,
    errorMessage,
    metrics,
    preset,
    status,
}: WebAnalyticsKpisProps) {
    const range = getPreset(preset);
    const comparison = kpiComparison(
        range.days,
        preset === "today" || preset === "24h",
    );

    return (
        <StatGroup2
            comparison={comparison.long}
            errorMessage={errorMessage}
            metrics={
                empty
                    ? []
                    : metrics.map((metric) => ({
                          ...metric,
                          formatter:
                              metric.changeType === "points"
                                  ? asPercent
                                  : undefined,
                      }))
            }
            showPrevious={compare}
            status={status}
            title={range.label}
            versus={comparison.short}
        />
    );
}
