"use client";

import {
    Area,
    AreaChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import type { ComponentProps } from "react";
import { useBlockState } from "@/components/patterns/block-state";
import {
    chartActiveDot,
    chartAxisProps,
    chartInitialTick,
    chartLineCursor,
    chartSeriesKey,
} from "@/components/ui/chart/chart-config";
import { chartLastDot } from "@/components/ui/chart/chart-dot";
import { useChartId } from "@/components/ui/chart/chart-hooks";
import { ChartPlaceholder } from "@/components/ui/chart/chart-placeholder";
import { chartPointTooltip } from "@/components/ui/chart/chart-tooltip-content";
import type { ChartValueFormatter } from "@/lib/types/chart";
import {
    TinyAreaChartGradients,
    tinyAreaGradient,
} from "@/components/ui/chart/tiny-area-chart-gradients";
import { cn } from "@/lib/utils/cn";

type AreaProps = ComponentProps<typeof Area>;

interface TinyAreaChartProps {
    accessibilityLayer?: boolean;
    areas: AreaProps[];
    className?: string;
    label?: string;
    data: unknown[];
    formatter?: ChartValueFormatter;
    height?: number | string;
    markLast?: string;
    scale?: "zero" | "data";
    xAxisKey?: string;
}

function TinyAreaChart({
    accessibilityLayer = true,
    areas,
    className,
    label,
    data,
    formatter,
    height = 180,
    markLast,
    scale = "zero",
    xAxisKey,
}: TinyAreaChartProps) {
    const id = useChartId();
    const state = useBlockState();
    const safeData = Array.isArray(data) ? data : [];
    const resolvedAreas = Array.isArray(areas) && areas.length > 0 ? areas : [];

    if (state)
        return <ChartPlaceholder className={className} height={height} />;

    return (
        <div className={cn("w-full", className)} style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    accessibilityLayer={accessibilityLayer}
                    aria-label={label}
                    data={safeData}
                    margin={{ top: 6, right: 6, bottom: 0, left: 6 }}
                >
                    <defs>
                        <TinyAreaChartGradients areas={resolvedAreas} id={id} />
                    </defs>
                    {xAxisKey && (
                        <XAxis
                            {...chartAxisProps}
                            dataKey={xAxisKey}
                            interval={0}
                            tickFormatter={chartInitialTick}
                        />
                    )}
                    <YAxis
                        hide
                        domain={
                            scale === "data"
                                ? [
                                      (min: number) =>
                                          min - (Math.abs(min) || 1) * 0.15,
                                      "dataMax",
                                  ]
                                : [0, "auto"]
                        }
                    />
                    <Tooltip
                        content={chartPointTooltip(formatter)}
                        cursor={chartLineCursor}
                    />
                    {resolvedAreas.map((areaProps, index) => {
                        const dataKey = chartSeriesKey(
                            areaProps.dataKey,
                            index,
                        );
                        const stroke = String(
                            areaProps.stroke ?? "var(--color-chart-2)",
                        );
                        return (
                            <Area
                                key={String(dataKey)}
                                type={areaProps.type ?? "monotone"}
                                strokeWidth={areaProps.strokeWidth ?? 2}
                                activeDot={chartActiveDot}
                                dot={
                                    markLast === dataKey
                                        ? chartLastDot(safeData.length, stroke)
                                        : false
                                }
                                {...areaProps}
                                fill={
                                    tinyAreaGradient(areaProps.fill)
                                        ? `url(#${id}-${index})`
                                        : "none"
                                }
                                fillOpacity={1}
                            />
                        );
                    })}
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export { TinyAreaChart };
export type { TinyAreaChartProps };
