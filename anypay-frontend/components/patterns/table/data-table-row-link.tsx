import { Link, type LinkProps } from "@/components/patterns/link";
import type { DataTableRowTriggerOptions } from "@/lib/types/data-table";
import { cn } from "@/lib/utils/cn";
import { ROW_TRIGGER } from "./data-table-classes";

function DataTableRowLink({
    className,
    truncate = true,
    ...props
}: LinkProps & DataTableRowTriggerOptions) {
    return (
        <Link
            data-slot="data-table-row-trigger"
            className={cn(ROW_TRIGGER, truncate && "truncate", className)}
            {...props}
        />
    );
}

export { DataTableRowLink };
