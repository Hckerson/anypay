"use client";

import { useBlockState } from "@/components/patterns/block-state";
import { cn } from "@/lib/utils/cn";

interface ChartPlaceholderProps {
    className?: string;
    height?: number | string;
}

function ChartPlaceholder({ className, height = 180 }: ChartPlaceholderProps) {
    const state = useBlockState();

    return (
        <div
            aria-hidden
            data-slot="chart-placeholder"
            className={cn(
                "w-full",
                state === "loading"
                    ? "bg-muted animate-pulse rounded-md motion-reduce:animate-none"
                    : "border-b border-dashed",
                className,
            )}
            style={{ height }}
        />
    );
}

export { ChartPlaceholder };
export type { ChartPlaceholderProps };
