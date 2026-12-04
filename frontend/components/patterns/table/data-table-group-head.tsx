import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { EDGES } from "./data-table-classes";

interface DataTableGroupHeadProps extends Omit<ComponentProps<"th">, "scope"> {
    colSpan: number;
}

function DataTableGroupHead({
    children,
    className,
    ...props
}: DataTableGroupHeadProps) {
    return (
        <th
            role="rowheader"
            scope="rowgroup"
            className={cn(
                "text-muted-foreground px-3 pt-4 pb-1.5 text-start text-xs font-medium",
                EDGES,
                className,
            )}
            {...props}
        >
            <span className="sticky start-[var(--data-table-inset,0.75rem)]">
                {children}
            </span>
        </th>
    );
}

export { DataTableGroupHead };
export type { DataTableGroupHeadProps };
