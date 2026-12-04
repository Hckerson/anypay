import type { ComponentProps } from "react";
import type { DataTableAlign } from "@/lib/types/data-table";
import { cn } from "@/lib/utils/cn";
import { ALIGN, EDGES, STICKY } from "./data-table-classes";

interface DataTableHeadProps extends Omit<ComponentProps<"th">, "align"> {
    align?: DataTableAlign;
    sticky?: boolean;
}

function DataTableHead({
    align = "start",
    className,
    sticky = false,
    ...props
}: DataTableHeadProps) {
    return (
        <th
            role="columnheader"
            scope="col"
            className={cn(
                "text-muted-foreground h-[var(--data-table-head-height,2.5rem)] px-3 align-middle text-xs font-medium whitespace-nowrap",
                EDGES,
                ALIGN[align],
                sticky && STICKY,
                className,
            )}
            {...props}
        />
    );
}

export { DataTableHead };
export type { DataTableHeadProps };
