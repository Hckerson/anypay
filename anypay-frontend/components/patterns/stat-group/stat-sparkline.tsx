"use client";

import { useBlockState } from "@/components/patterns/block-state";
import { TinyAreaChart } from "@/components/ui/chart";
import type { StatFormatter } from "@/lib/types/stat-group";
import { cn } from "@/lib/utils/cn";
import { defaultFormatter } from "./stat-format";

interface StatSparklineProps {
    animated?: boolean;
    className?: string;
    color?: string;
    data: number[];
    formatter?: StatFormatter;
    label: string;
    labels?: string[];
}

function StatSparkline({
    animated = true,
    className,
    color = "var(--color-chart-2)",
    data,
    formatter = defaultFormatter,
    label,
    labels,
}: StatSparklineProps) {
    const state = useBlockState();
    if (state === "loading") {
        return (
            <div
                aria-hidden
                className={cn(
                    "bg-muted h-8 w-full animate-pulse rounded-md motion-reduce:animate-none",
                    className,
                )}
            />
        );
    }
    if (data.length < 2) return null;

    return (
        <div
            role="img"
            aria-label={label}
            className={cn("h-8 w-full", className)}
        >
            <TinyAreaChart
                accessibilityLayer={false}
                areas={[
                    {
                        dataKey: "value",
                        fill: color,
                        fillOpacity: 0.2,
                        isAnimationActive: animated,
                        stroke: color,
                    },
                ]}
                data={data.map((value, index) => ({
                    label: labels?.[index],
                    value,
                }))}
                formatter={formatter}
                height="100%"
                markLast="value"
                scale="data"
            />
        </div>
    );
}

export { StatSparkline };
export type { StatSparklineProps };
