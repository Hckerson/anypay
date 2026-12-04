import type { ComponentProps } from "react";
import type { DataTableRowTriggerOptions } from "@/lib/types/data-table";
import { cn } from "@/lib/utils/cn";
import { ROW_TRIGGER } from "./data-table-classes";

function DataTableRowTrigger({
    className,
    truncate = true,
    ...props
}: ComponentProps<"button"> & DataTableRowTriggerOptions) {
    return (
        <button
            data-slot="data-table-row-trigger"
            type="button"
            className={cn(ROW_TRIGGER, truncate && "truncate", className)}
            {...props}
        />
    );
}

export { DataTableRowTrigger };
