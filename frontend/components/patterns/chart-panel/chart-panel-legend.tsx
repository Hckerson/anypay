"use client";

import { useBlockState } from "@/components/patterns/block-state";
import { ChartPanelKey } from "@/components/patterns/chart-panel/chart-panel-key";
import type { ChartPanelLegendItem } from "@/lib/types/chart";
import { cn } from "@/lib/utils/cn";

interface ChartPanelLegendProps {
    className?: string;
    items: ChartPanelLegendItem[];
}

function ChartPanelLegend({ className, items }: ChartPanelLegendProps) {
    const state = useBlockState();
    if (state === "empty" || state === "error") return null;

    return (
        <ul
            className={cn(
                "text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs",
                className,
            )}
        >
            {items.map((item) => (
                <li key={item.label} className="flex items-center gap-1.5">
                    <ChartPanelKey color={item.color} shape={item.shape} />
                    {item.label}
                </li>
            ))}
        </ul>
    );
}

export { ChartPanelLegend };
export type { ChartPanelLegendProps };
