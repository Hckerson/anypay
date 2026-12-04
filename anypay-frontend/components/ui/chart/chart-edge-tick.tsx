"use client";

import type { ComponentProps } from "react";
import { Text } from "recharts";
import { chartAxisProps } from "@/components/ui/chart/chart-config";

type ChartEdgeTickProps = Omit<ComponentProps<typeof Text>, "children"> & {
    index?: number;
    payload?: { coordinate: number; value: unknown };
    tickFormatter?: (value: never, index: number) => string;
    visibleTicksCount?: number;
};

function ChartEdgeTick({
    index = 0,
    payload,
    tickFormatter,
    visibleTicksCount = 0,
    ...props
}: ChartEdgeTickProps) {
    if (!payload) return null;
    const first = index === 0;
    const last = visibleTicksCount > 1 && index === visibleTicksCount - 1;
    const label = tickFormatter
        ? tickFormatter(payload.value as never, index)
        : String(payload.value);
    return (
        <Text
            {...props}
            {...chartAxisProps.tick}
            textAnchor={first ? "start" : last ? "end" : props.textAnchor}
            x={first || last ? payload.coordinate : props.x}
        >
            {label}
        </Text>
    );
}

export { ChartEdgeTick };
export type { ChartEdgeTickProps };
