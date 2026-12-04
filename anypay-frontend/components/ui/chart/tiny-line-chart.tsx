"use client";

import {
    Line,
    LineChart,
    type LineProps,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
} from "recharts";
import { useBlockState } from "@/components/patterns/block-state";
import {
    chartLineCursor,
    chartReferenceLineLabel,
    chartReferenceProps,
    chartSeriesKey,
} from "@/components/ui/chart/chart-config";
import { ChartPlaceholder } from "@/components/ui/chart/chart-placeholder";
import { chartPointTooltip } from "@/components/ui/chart/chart-tooltip-content";
import type { ChartValueFormatter } from "@/lib/types/chart";
import { cn } from "@/lib/utils/cn";

interface TinyLineChartProps {
    accessibilityLayer?: boolean;
    className?: string;
    label?: string;
    data: unknown[];
    formatter?: ChartValueFormatter;
    height?: number | string;
    lines: LineProps[];
    reference?: { label: string; value: number };
}

function TinyLineChart({
    accessibilityLayer = true,
    className,
    label,
    data,
    formatter,
    height = 180,
    lines,
    reference,
}: TinyLineChartProps) {
    const state = useBlockState();
    if (state)
        return <ChartPlaceholder className={className} height={height} />;

    const safeData = Array.isArray(data) ? data : [];
    const resolvedLines = Array.isArray(lines) && lines.length > 0 ? lines : [];

    return (
        <div className={cn("w-full", className)} style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    accessibilityLayer={accessibilityLayer}
                    aria-label={label}
                    data={safeData}
                >
                    {reference && (
                        <ReferenceLine
                            {...chartReferenceProps}
                            ifOverflow="extendDomain"
                            y={reference.value}
                            label={chartReferenceLineLabel(reference.label)}
                        />
                    )}
                    <Tooltip
                        content={chartPointTooltip(formatter)}
                        cursor={chartLineCursor}
                    />
                    {resolvedLines.map((lineProps, index) => (
                        <Line
                            key={String(
                                chartSeriesKey(lineProps.dataKey, index),
                            )}
                            type={lineProps.type ?? "monotone"}
                            strokeWidth={lineProps.strokeWidth ?? 2}
                            dot={lineProps.dot ?? { r: 4 }}
                            {...lineProps}
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export { TinyLineChart };
export type { TinyLineChartProps };
