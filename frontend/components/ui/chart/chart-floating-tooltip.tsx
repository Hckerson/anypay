"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { chartTooltipPosition } from "@/components/ui/chart/chart-position";
import { ChartTooltipFrame } from "@/components/ui/chart/chart-tooltip";

interface ChartFloatingTooltipProps {
    active: boolean;
    children: ReactNode;
    flip?: boolean;
    x: number;
    y: number;
}

function ChartFloatingTooltip({
    active,
    children,
    flip,
    x,
    y,
}: ChartFloatingTooltipProps) {
    const ref = useRef<HTMLDivElement>(null);
    const shown = useRef(false);

    useLayoutEffect(() => {
        const node = ref.current;
        const parent = node?.offsetParent;
        const appearing = active && !shown.current;
        shown.current = active;
        if (!node || !parent || !active) return;
        const origin = parent.getBoundingClientRect();
        const { toX, toY } = chartTooltipPosition(node, origin, x, y, flip);
        node.style.transform = `translate(${toX}px, ${toY}px)`;
        if (appearing) {
            node.style.transition = "none";
            node.getBoundingClientRect();
            node.style.transition = "";
        }
    });

    return (
        <div
            ref={ref}
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-(--z-indices-tooltip) transition-transform duration-(--durations-slower) ease-(--timing-functions-out) motion-reduce:transition-none"
            style={{ visibility: active ? "visible" : "hidden" }}
        >
            <ChartTooltipFrame>{children}</ChartTooltipFrame>
        </div>
    );
}

export { ChartFloatingTooltip };
export type { ChartFloatingTooltipProps };
