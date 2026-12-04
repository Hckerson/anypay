"use client";

import { SkeletonText, useBlockState } from "@/components/patterns/block-state";
import { getKPIChange } from "@/components/patterns/kpi";
import { Trend } from "@/components/patterns/trend";
import type { StatMetric } from "@/lib/types/stat-group";
import { cn } from "@/lib/utils/cn";
import { formatSignedCount, formatSignedPoints } from "./stat-format";

interface StatDeltaPillProps {
    className?: string;
    metric: StatMetric;
}

function StatDeltaPill({ className, metric }: StatDeltaPillProps) {
    const state = useBlockState();
    const change = getKPIChange(metric);

    if (state === "loading") return <SkeletonText className="w-14" />;
    if (change === undefined) return null;

    return (
        <Trend
            className={cn("[&_svg]:size-3.5", className)}
            formatter={
                metric.changeType === "points"
                    ? formatSignedPoints
                    : metric.changeType === "count"
                      ? formatSignedCount
                      : undefined
            }
            goodDirection={metric.goodDirection}
            trend={change}
            trendIcon="arrow"
            variant="badge"
        />
    );
}

export { StatDeltaPill };
export type { StatDeltaPillProps };
