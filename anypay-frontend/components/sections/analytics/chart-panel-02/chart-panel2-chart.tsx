"use client";

import {
    Area,
    AreaChart,
    CartesianGrid,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import {
    ChartPanelFigure,
    ChartPanelTable,
} from "@/components/patterns/chart-panel";
import type { StatMetric } from "@/components/patterns/stat-group";
import {
    chartActiveDot,
    chartAxisProps,
    chartGridProps,
    chartLastDot,
    chartLineCursor,
    chartReferenceLabel,
    chartReferenceProps,
    ChartTooltipContent,
    chartValueAxisWidth,
    useChartId,
} from "@/components/ui/chart";
import { TabsContent } from "@/components/ui/tabs";
import { formatCompact, formatNumber } from "@/lib/format";
import type { SeriesPoint } from "@/lib/types/analytics-sections";

interface ChartPanel2ChartProps {
    data: SeriesPoint[];
    metric: StatMetric;
    title: string;
}

const SERIES_COLOR = "var(--color-chart-2)";

export const ChartPanel2Chart = ({
    data,
    metric,
    title,
}: ChartPanel2ChartProps) => {
    const gradient = useChartId();
    const format = metric.formatter ?? ((value: number) => formatNumber(value));
    const values = data.map((point) => Number(point[metric.key] ?? 0));
    const average =
        values.length > 0
            ? values.reduce((sum, value) => sum + value, 0) / values.length
            : 0;

    return (
        <TabsContent
            value={metric.key}
            className="mt-1 flex flex-col gap-3 border-t pt-4"
        >
            <ChartPanelFigure className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        aria-label={`${title}: ${metric.label} chart`}
                        data={data}
                        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                    >
                        <defs>
                            <linearGradient
                                id={gradient}
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="0%"
                                    stopColor={SERIES_COLOR}
                                    stopOpacity={0.3}
                                />
                                <stop
                                    offset="100%"
                                    stopColor={SERIES_COLOR}
                                    stopOpacity={0}
                                />
                            </linearGradient>
                        </defs>
                        <CartesianGrid {...chartGridProps} />
                        <XAxis
                            {...chartAxisProps}
                            dataKey="label"
                            interval="preserveStartEnd"
                            minTickGap={40}
                        />
                        <YAxis
                            {...chartAxisProps}
                            domain={["auto", "auto"]}
                            tickFormatter={(value: number) =>
                                metric.formatter
                                    ? metric.formatter(value)
                                    : formatCompact(value)
                            }
                            width={chartValueAxisWidth}
                        />
                        <Tooltip
                            content={(tooltipProps) => (
                                <ChartTooltipContent
                                    {...tooltipProps}
                                    valueFormatter={format}
                                />
                            )}
                            cursor={chartLineCursor}
                        />
                        <ReferenceLine
                            {...chartReferenceProps}
                            y={average}
                            label={{
                                ...chartReferenceLabel,
                                value: `avg ${format(Math.round(average))}`,
                                position: "insideBottomLeft",
                                dy: -4,
                            }}
                        />
                        <Area
                            activeDot={chartActiveDot}
                            dataKey={metric.key}
                            dot={chartLastDot(data.length, SERIES_COLOR)}
                            fill={`url(#${gradient})`}
                            name={metric.label}
                            stroke={SERIES_COLOR}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            type="monotone"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </ChartPanelFigure>
            <ChartPanelTable
                caption={`${title}: ${metric.label} by day`}
                columns={[
                    { key: "label", label: "Day" },
                    { format, key: metric.key, label: metric.label },
                ]}
                rows={data}
            />
        </TabsContent>
    );
};
