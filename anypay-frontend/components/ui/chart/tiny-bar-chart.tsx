"use client";

import {
    Bar,
    BarChart,
    type BarProps,
    Cell,
    LabelList,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
} from "recharts";
import { useBlockState } from "@/components/patterns/block-state";
import { chartBarValueLabel } from "@/components/ui/chart/chart-bar-value-label";
import {
    chartAxisProps,
    chartBarCursor,
    chartFadedColor,
    chartInitialTick,
    chartReferenceLineLabel,
    chartReferenceProps,
    chartSeriesKey,
} from "@/components/ui/chart/chart-config";
import { ChartPlaceholder } from "@/components/ui/chart/chart-placeholder";
import { chartPointTooltip } from "@/components/ui/chart/chart-tooltip-content";
import type { ChartValueFormatter } from "@/lib/types/chart";
import { cn } from "@/lib/utils/cn";

interface TinyBarChartProps {
    accessibilityLayer?: boolean;
    bars: BarProps[];
    className?: string;
    label?: string;
    data: unknown[];
    fadedBefore?: number;
    formatter?: ChartValueFormatter;
    height?: number | string;
    highlightIndex?: number;
    highlightLabel?: boolean;
    reference?: { label: string; value: number };
    xAxisKey?: string;
}

function TinyBarChart({
    accessibilityLayer = true,
    bars,
    className,
    label,
    data,
    fadedBefore,
    formatter,
    height = 180,
    highlightIndex,
    highlightLabel = true,
    reference,
    xAxisKey,
}: TinyBarChartProps) {
    const state = useBlockState();
    if (state)
        return <ChartPlaceholder className={className} height={height} />;

    const safeData = Array.isArray(data) ? data : [];
    const resolvedBars = Array.isArray(bars) && bars.length > 0 ? bars : [];
    const highlighted = highlightIndex !== undefined && highlightIndex >= 0;
    const labelled = highlighted && highlightLabel;
    const full = (cell: number) =>
        (highlighted ? cell === highlightIndex : true) &&
        cell >= (fadedBefore ?? 0);

    return (
        <div className={cn("w-full", className)} style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    accessibilityLayer={accessibilityLayer}
                    aria-label={label}
                    data={safeData}
                    margin={
                        labelled
                            ? { top: 18, right: 0, bottom: 0, left: 0 }
                            : highlighted
                              ? { top: 0, right: 0, bottom: 0, left: 0 }
                              : undefined
                    }
                >
                    {xAxisKey && (
                        <XAxis
                            {...chartAxisProps}
                            dataKey={xAxisKey}
                            interval={0}
                            tickFormatter={chartInitialTick}
                        />
                    )}
                    {reference && (
                        <ReferenceLine
                            {...chartReferenceProps}
                            y={reference.value}
                            label={chartReferenceLineLabel(reference.label)}
                        />
                    )}
                    <Tooltip
                        content={chartPointTooltip(formatter)}
                        cursor={chartBarCursor}
                    />
                    {resolvedBars.map((barProps, index) => {
                        const dataKey = chartSeriesKey(barProps.dataKey, index);
                        const color =
                            typeof barProps.fill === "object"
                                ? barProps.fill.color
                                : barProps.fill;

                        return (
                            <Bar
                                key={String(dataKey)}
                                radius={barProps.radius ?? [4, 4, 0, 0]}
                                {...barProps}
                            >
                                {(highlighted || fadedBefore !== undefined) &&
                                    index === 0 &&
                                    safeData.map((_, cell) => (
                                        <Cell
                                            key={cell}
                                            fill={
                                                full(cell)
                                                    ? color
                                                    : color &&
                                                      chartFadedColor(color)
                                            }
                                        />
                                    ))}
                                {labelled && index === 0 && (
                                    <LabelList
                                        dataKey={dataKey}
                                        content={chartBarValueLabel(
                                            highlightIndex,
                                            formatter,
                                        )}
                                    />
                                )}
                            </Bar>
                        );
                    })}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export { TinyBarChart };
export type { TinyBarChartProps };
