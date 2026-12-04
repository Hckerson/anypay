"use client";

import { type BarShapeProps, Rectangle } from "recharts";
import { useChartHovered } from "@/components/ui/chart/chart-hooks";
import type { ChartHoverBarLook } from "@/lib/types/chart";

interface ChartHoverBarProps extends Omit<BarShapeProps, "radius"> {
    look: (hovered: boolean | null) => ChartHoverBarLook;
    radius?: number | [number, number, number, number];
}

function ChartHoverBar({
    height,
    look,
    payload,
    radius = 0,
    width,
    x,
    y,
}: ChartHoverBarProps) {
    const { className, color, fill, fillOpacity } = look(
        useChartHovered(payload),
    );
    return (
        <Rectangle
            className={className}
            color={color}
            fill={fill}
            fillOpacity={fillOpacity}
            height={height}
            radius={radius}
            width={width}
            x={x}
            y={y}
        />
    );
}

export { ChartHoverBar };
export type { ChartHoverBarProps };
