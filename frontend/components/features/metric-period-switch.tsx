"use client";

import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { STATS_COPY, STATS_PERIODS } from "@/lib/stats/constants";
import type { StatsPeriod } from "@/lib/types/stats";
import { METRIC_PERIOD_INDICATOR, METRIC_PERIOD_ITEM, METRIC_PERIOD_ROOT } from "@/lib/ui/metric-card";

type MetricPeriodSwitchProps = { period: StatsPeriod; onChange: (value: unknown) => void };

export function MetricPeriodSwitch({ period, onChange }: MetricPeriodSwitchProps) {
    return (
        <SegmentedControl<StatsPeriod>
            aria-label={STATS_COPY.periodGroup}
            className={METRIC_PERIOD_ROOT}
            indicatorClassName={METRIC_PERIOD_INDICATOR}
            value={period}
            onValueChange={onChange}
        >
            {STATS_PERIODS.map((value) => (
                <SegmentedControlItem<StatsPeriod> aria-label={STATS_COPY.tabLabel(value)} className={METRIC_PERIOD_ITEM} key={value} value={value}>
                    {STATS_COPY.tab[value]}
                </SegmentedControlItem>
            ))}
        </SegmentedControl>
    );
}
