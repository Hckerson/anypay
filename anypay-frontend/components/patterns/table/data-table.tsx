"use client";

import { type ComponentProps, type ReactNode, useId } from "react";
import type { DataTableDensity } from "@/lib/types/data-table";
import { cn } from "@/lib/utils/cn";
import { useOverflows } from "./use-overflows";

interface DataTableProps extends ComponentProps<"table"> {
    caption?: ReactNode;
    density?: DataTableDensity;
    scroll?: boolean;
}

function DataTable({
    caption,
    children,
    className,
    density = "default",
    scroll = true,
    ...props
}: DataTableProps) {
    const captionId = useId();
    const [containerRef, overflows] = useOverflows();

    const table = (
        <table
            role="table"
            data-slot="data-table"
            className={cn(
                "w-full border-collapse text-sm",
                density === "compact" &&
                    "[--data-table-cell-height:auto] [--data-table-cell-py:0.625rem] [--data-table-head-height:2rem]",
                className,
            )}
            {...props}
        >
            {caption && (
                <caption id={captionId} className="sr-only">
                    {caption}
                </caption>
            )}
            {children}
        </table>
    );

    if (!scroll) return table;

    return (
        <div
            ref={containerRef}
            data-slot="data-table-container"
            role={overflows && caption ? "region" : undefined}
            aria-labelledby={overflows && caption ? captionId : undefined}
            tabIndex={overflows ? 0 : undefined}
            className="focus-visible:ring-ring/50 relative isolate w-full [scrollbar-width:thin] overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-inset"
        >
            {table}
        </div>
    );
}

export { DataTable };
export type { DataTableProps };
