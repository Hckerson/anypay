import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { OPEN_ROW, ROW_HOST } from "./data-table-classes";

interface DataTableRowProps extends ComponentProps<"tr"> {
    highlighted?: boolean;
}

function DataTableRow({ className, highlighted, ...props }: DataTableRowProps) {
    return (
        <tr
            role="row"
            data-highlighted={highlighted || undefined}
            className={cn(
                "group/data-table-row data-[state=selected]:bg-muted/50 data-highlighted:bg-muted border-b last:border-b-0",
                ROW_HOST,
                OPEN_ROW,
                className,
            )}
            {...props}
        />
    );
}

export { DataTableRow };
export type { DataTableRowProps };
