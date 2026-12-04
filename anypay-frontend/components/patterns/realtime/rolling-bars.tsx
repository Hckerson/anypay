"use client";

import { type ChartValueFormatter, TinyBarChart } from "@/components/ui/chart";
import { cn } from "@/lib/utils/cn";

export interface RollingBarsProps {
    className?: string;
    color?: string;
    formatter?: ChartValueFormatter;
    height?: number;
    highlightLatest?: boolean;
    labels?: string[];
    values: number[];
}

export function RollingBars({
    className,
    color = "var(--color-chart-2)",
    formatter,
    height = 64,
    highlightLatest = true,
    labels,
    values,
}: RollingBarsProps) {
    return (
        <div aria-hidden className={cn("w-full", className)}>
            <TinyBarChart
                accessibilityLayer={false}
                bars={[
                    {
                        dataKey: "value",
                        fill: color,
                        isAnimationActive: false,
                        radius: [2, 2, 0, 0],
                    },
                ]}
                data={values.map((value, index) => ({
                    label: labels?.[index],
                    value,
                }))}
                formatter={formatter}
                height={height}
                highlightIndex={highlightLatest ? values.length - 1 : undefined}
                highlightLabel={false}
            />
        </div>
    );
}
