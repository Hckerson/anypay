"use client";

import { SkeletonText, useBlockState } from "@/components/patterns/block-state";
import { KPIChange, getKPIChange } from "@/components/patterns/kpi";
import { Trend } from "@/components/patterns/trend";
import { cn } from "@/lib/utils/cn";
import type { StatChangeProps } from "./stat-change";
import {
    defaultFormatter,
    formatSignedCount,
    formatSignedPoints,
} from "./stat-format";

function StatChangeContent({
    className,
    comparison = "the previous period",
    metric,
    showPrevious = true,
    variant = "sentence",
}: StatChangeProps) {
    const state = useBlockState();
    const change = getKPIChange(metric);

    if (state === "loading") {
        return (
            <span className={cn("block text-sm", className)}>
                <SkeletonText
                    className={variant === "sentence" ? "w-48" : "w-16"}
                />
            </span>
        );
    }
    if (change === undefined) return null;

    if (variant === "arrow") {
        return (
            <span
                className={cn(
                    "flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs",
                    className,
                )}
            >
                <Trend
                    className="text-xs [&_svg]:size-3.5"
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
                />
                {showPrevious && metric.previous !== undefined ? (
                    <span className="text-muted-foreground whitespace-nowrap">
                        vs{" "}
                        {(metric.formatter ?? defaultFormatter)(
                            metric.previous,
                        )}
                    </span>
                ) : (
                    <span className="sr-only">compared with {comparison}</span>
                )}
            </span>
        );
    }

    return (
        <KPIChange
            inline
            changeType={metric.changeType}
            className={className}
            comparison={comparison}
            goodDirection={metric.goodDirection}
            previous={metric.previous}
            value={metric.value}
            variant={variant}
        />
    );
}

export { StatChangeContent };
