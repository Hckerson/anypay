"use client";

import { type CSSProperties, useState } from "react";
import { AnimatedNumber } from "@/components/patterns/animated-number";
import {
    Stat,
    StatDeltaPill,
    StatLabel,
    StatScrubChart,
    StatValue,
    formatStatValue,
} from "@/components/patterns/stat-group";
import {
    daysAgo,
    describeHistory,
} from "@/components/sections/analytics/stat-group-02/stat-group2-format";
import { formatNumber } from "@/lib/format";
import type { SparklineMetric } from "@/lib/types/analytics-sections";

export interface StatGroup2CellProps {
    index: number;
    metric: SparklineMetric;
    showPrevious: boolean;
    versus: string;
}

export function StatGroup2Cell({
    index,
    metric,
    showPrevious,
    versus,
}: StatGroup2CellProps) {
    const [active, setActive] = useState<number | null>(null);
    const format = metric.formatter ?? ((value: number) => formatNumber(value));
    const labels = metric.labels ?? daysAgo(metric.history.length);
    const previous = showPrevious ? metric.previousHistory : undefined;
    const point = active === null ? undefined : metric.history[active];
    const pointText = (at: number) => {
        const before = previous?.[at];
        const base = `${labels[at]}: ${format(metric.history[at])}`;
        return before === undefined
            ? base
            : `${base}, ${versus} ${format(before)}`;
    };

    return (
        <Stat
            className="animate-enter grid content-start gap-x-4 gap-y-1 @xl:grid-cols-[minmax(0,1fr)_minmax(0,8rem)]"
            style={{ "--stagger": index } as CSSProperties}
        >
            <StatLabel>{metric.label}</StatLabel>
            <StatValue className="text-2xl font-medium @xl:text-3xl">
                {point === undefined ? (
                    <AnimatedNumber
                        value={metric.value}
                        formatter={(value) =>
                            formatStatValue({ ...metric, value })
                        }
                    />
                ) : (
                    format(point)
                )}
            </StatValue>
            <dd className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                {active === null ? (
                    <>
                        <StatDeltaPill metric={metric} />
                        <span className="text-muted-foreground sr-only whitespace-nowrap @xl:not-sr-only">
                            {versus}
                        </span>
                    </>
                ) : (
                    <span className="text-muted-foreground tabular-nums">
                        {labels[active]}
                        {previous?.[active] !== undefined &&
                            ` · ${versus} ${format(previous[active])}`}
                    </span>
                )}
            </dd>
            <dd className="mt-1 @xl:col-start-2 @xl:row-span-3 @xl:row-start-1 @xl:mt-0 @xl:self-center">
                <StatScrubChart
                    active={active}
                    className="h-10 @xl:h-14"
                    data={metric.history}
                    label={describeHistory(metric)}
                    onActiveChange={setActive}
                    previous={previous}
                    valueText={pointText}
                />
            </dd>
        </Stat>
    );
}
