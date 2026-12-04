"use client";

import type { ReactNode } from "react";
import { useBlockState } from "@/components/patterns/block-state";
import { ChartPlaceholder } from "@/components/ui/chart";
import { cn } from "@/lib/utils/cn";

interface ChartPanelFigureProps {
    children: ReactNode;
    className?: string;
}

function ChartPanelFigure({ children, className }: ChartPanelFigureProps) {
    const state = useBlockState();

    return (
        <div
            className={cn(
                "w-full tabular-nums [&_.recharts-tooltip-wrapper]:z-(--z-indices-tooltip)",
                className,
            )}
        >
            {state ? <ChartPlaceholder height="100%" /> : children}
        </div>
    );
}

export { ChartPanelFigure };
export type { ChartPanelFigureProps };
