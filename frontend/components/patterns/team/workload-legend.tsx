"use client";

import type { WorkloadLegendItem } from "@/lib/types/team";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils/cn";

export function WorkloadLegend({
    className,
    items,
}: {
    className?: string;
    items: WorkloadLegendItem[];
}) {
    return (
        <ul
            data-slot="workload-legend"
            className={cn(
                "text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs",
                className,
            )}
        >
            {items.map((item) => (
                <li key={item.key} className="flex items-center gap-1.5">
                    <span
                        aria-hidden
                        className="bg-muted size-2 overflow-hidden rounded-full"
                    >
                        <span
                            className="block size-full"
                            style={{ backgroundColor: item.fill }}
                        />
                    </span>
                    <span>
                        <span className="text-foreground font-medium tabular-nums">
                            {formatNumber(item.value)}
                        </span>{" "}
                        {item.label}
                    </span>
                </li>
            ))}
        </ul>
    );
}
