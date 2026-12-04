import type { ComponentProps } from "react";
import type { DataTableAlign } from "@/lib/types/data-table";
import { cn } from "@/lib/utils/cn";
import { STICKY, cellClassName } from "./data-table-classes";

interface DataTableRowHeadProps extends Omit<
    ComponentProps<"th">,
    "align" | "scope"
> {
    align?: DataTableAlign;
    primary?: boolean;
    sticky?: boolean;
    truncate?: boolean;
}

function DataTableRowHead({
    align,
    className,
    primary,
    sticky = false,
    truncate,
    ...props
}: DataTableRowHeadProps) {
    return (
        <th
            role="rowheader"
            scope="row"
            className={cn(
                "font-normal",
                cellClassName({ align, primary, truncate }),
                sticky && STICKY,
                className,
            )}
            {...props}
        />
    );
}

export { DataTableRowHead };
export type { DataTableRowHeadProps };
