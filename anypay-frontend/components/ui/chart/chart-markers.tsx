"use client";

import { chartTextStyle } from "@/components/ui/chart/chart-config";

import { useEffect } from "react";
import { useActiveTooltipLabel, usePlotArea, useXAxisScale } from "recharts";
import { chartReferenceColor } from "@/components/ui/chart/chart-config";
import {
    MARKER_GAP,
    layoutChartMarkers,
} from "@/components/ui/chart/chart-markers-layout";
import type { ChartMarker } from "@/lib/types/chart";

interface ChartMarkersProps {
    delay?: number;
    markers: ChartMarker[];
    onPinsChange?: (pins: ChartMarker[] | null) => void;
}

const fillTransition =
    "transition-[fill] duration-(--durations-normal) ease-(--timing-functions-out)";

function ChartMarkers({ delay = 0, markers, onPinsChange }: ChartMarkersProps) {
    const scale = useXAxisScale();
    const plot = usePlotArea();
    const activeLabel = useActiveTooltipLabel();

    const placed =
        scale && plot
            ? markers
                  .map((marker) => ({
                      ...marker,
                      at: scale(marker.x, { position: "middle" }),
                  }))
                  .filter(
                      (marker): marker is ChartMarker & { at: number } =>
                          marker.at !== undefined,
                  )
                  .sort((a, b) => a.at - b.at)
            : [];
    const anchors = plot
        ? layoutChartMarkers(
              placed.map((marker) => marker.at),
              placed.map((marker) => marker.label),
              { left: plot.x, right: plot.x + plot.width },
          )
        : [];
    const pins =
        anchors === null
            ? JSON.stringify(placed.map(({ label, x }) => ({ label, x })))
            : null;

    useEffect(() => {
        onPinsChange?.(
            pins === null ? null : (JSON.parse(pins) as ChartMarker[]),
        );
    }, [onPinsChange, pins]);

    if (!plot) return null;
    const top = plot.y;

    return (
        <g aria-hidden data-slot="chart-markers">
            {placed.map((marker, index) => {
                const active =
                    activeLabel !== undefined &&
                    String(activeLabel) === String(marker.x);
                const color = active
                    ? "var(--color-chart-2)"
                    : "var(--color-foreground)";
                const anchor = anchors?.[index];
                return (
                    <g
                        key={`${marker.x}-${marker.label}`}
                        className="transition-[opacity,translate] duration-(--durations-slower) ease-(--timing-functions-out) starting:-translate-y-2 starting:opacity-0"
                        style={{ transitionDelay: `${delay + index * 180}ms` }}
                    >
                        <line
                            x1={marker.at}
                            x2={marker.at}
                            y1={top}
                            y2={top + plot.height}
                            stroke={
                                active
                                    ? "var(--color-chart-2)"
                                    : chartReferenceColor
                            }
                            strokeDasharray="3 3"
                            className="transition-[stroke] duration-(--durations-normal) ease-(--timing-functions-out)"
                        />
                        {anchor ? (
                            <>
                                <circle
                                    cx={marker.at}
                                    cy={top - 7}
                                    r={3}
                                    fill={color}
                                    className={fillTransition}
                                />
                                <text
                                    x={
                                        anchor === "end"
                                            ? marker.at - MARKER_GAP
                                            : marker.at + MARKER_GAP
                                    }
                                    y={top - 3}
                                    textAnchor={anchor}
                                    style={chartTextStyle}
                                    fontWeight={500}
                                    fill={color}
                                    className={fillTransition}
                                >
                                    {marker.label}
                                </text>
                            </>
                        ) : (
                            <>
                                <circle
                                    cx={marker.at}
                                    cy={top - 10}
                                    r={8}
                                    fill={color}
                                    className={fillTransition}
                                />
                                <text
                                    x={marker.at}
                                    y={top - 6}
                                    textAnchor="middle"
                                    style={chartTextStyle}
                                    fontWeight={600}
                                    fill="var(--color-background)"
                                >
                                    {index + 1}
                                </text>
                            </>
                        )}
                    </g>
                );
            })}
        </g>
    );
}

export { ChartMarkers };
export type { ChartMarkersProps };
