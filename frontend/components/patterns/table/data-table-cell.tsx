import type { ComponentProps } from "react";
import type { DataTableAlign } from "@/lib/types/data-table";
import { cn } from "@/lib/utils/cn";
import { cellClassName } from "./data-table-classes";

interface DataTableCellProps extends Omit<ComponentProps<"td">, "align"> {
    align?: DataTableAlign;
    primary?: boolean;
    truncate?: boolean;
}

function DataTableCell({
    align,
    className,
    primary,
    truncate,
    ...props
}: DataTableCellProps) {
    return (
        <td
            role="cell"
            className={cn(
                cellClassName({ align, primary, truncate }),
                className,
            )}
            {...props}
        />
    );
}

export { DataTableCell };
export type { DataTableCellProps };
