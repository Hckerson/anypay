"use client";

import { useSyncExternalStore } from "react";
import {
    Area,
    AreaChart,
    Line,
    ReferenceDot,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { useBlockState } from "@/components/patterns/block-state";
import { useChartId } from "@/components/ui/chart";
import {
    prefersReducedMotion,
    subscribeToReducedMotion,
} from "@/lib/hooks/animated-number-frames";
import { cn } from "@/lib/utils/cn";
import * as scrub from "./scrub-chart-config";
import { scrubHandlers } from "./scrub-handlers";

interface StatScrubChartProps {
    active: number | null;
    className?: string;
    color?: string;
    data: number[];
    label: string;
    onActiveChange: (index: number | null) => void;
    previous?: number[];
    valueText: (index: number) => string;
}

function StatScrubChart({
    active,
    className,
    color = "var(--color-chart-2)",
    data,
    label,
    onActiveChange,
    previous,
    valueText,
}: StatScrubChartProps) {
    const id = useChartId();
    const state = useBlockState();
    const reduced = useSyncExternalStore(
        subscribeToReducedMotion,
        prefersReducedMotion,
        () => true,
    );
    if (state === "loading") {
        return (
            <div
                aria-hidden
                className="bg-muted h-14 w-full animate-pulse rounded-md motion-reduce:animate-none"
            />
        );
    }
    if (data.length < 2) return null;

    const last = data.length - 1;
    const shown = active ?? last;
    const points = data.map((value, index) => ({
        index,
        previous: previous?.[index],
        value,
    }));
    const { onKeyDown, track } = scrubHandlers(shown, last, onActiveChange);

    return (
        <div
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={last}
            aria-valuenow={shown}
            aria-valuetext={valueText(shown)}
            onBlur={() => onActiveChange(null)}
            onKeyDown={onKeyDown}
            className={cn(
                "focus-visible:ring-ring/50 h-14 w-full cursor-crosshair rounded-md outline-none focus-visible:ring-3",
                className,
            )}
        >
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={points}
                    margin={scrub.scrubMargin}
                    onMouseLeave={() => onActiveChange(null)}
                    onMouseMove={(chart) => track(chart.activeTooltipIndex)}
                    onTouchMove={(chart) => track(chart.activeTooltipIndex)}
                >
                    <defs>
                        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                            <stop
                                offset="0%"
                                stopColor={color}
                                stopOpacity={0.35}
                            />
                            <stop
                                offset="100%"
                                stopColor={color}
                                stopOpacity={0}
                            />
                        </linearGradient>
                    </defs>
                    <XAxis
                        hide
                        dataKey="index"
                        domain={[0, last]}
                        type="number"
                    />
                    <YAxis hide domain={[...scrub.scrubValueDomain]} />
                    <Tooltip content={() => null} cursor={false} />
                    {previous && (
                        <Line
                            {...scrub.scrubPreviousLine}
                            isAnimationActive={!reduced}
                        />
                    )}
                    <Area
                        {...scrub.scrubArea}
                        fill={`url(#${id})`}
                        isAnimationActive={!reduced}
                        stroke={color}
                    />
                    {active !== null && (
                        <ReferenceLine
                            x={active}
                            stroke={scrub.scrubCursorColor}
                        />
                    )}
                    <ReferenceDot
                        {...scrub.scrubDot}
                        x={shown}
                        y={data[shown]}
                        fill={color}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export { StatScrubChart };
export type { StatScrubChartProps };
