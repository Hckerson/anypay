import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { OPEN_ITEM, ROW_HOST } from "./data-table-classes";

function DataTableListItem({ className, ...props }: ComponentProps<"li">) {
    return (
        <li
            data-slot="data-table-list-item"
            className={cn(
                "data-[state=selected]:bg-muted/50 px-[var(--data-table-inset,0.75rem)]",
                ROW_HOST,
                OPEN_ITEM,
                className,
            )}
            {...props}
        />
    );
}

export { DataTableListItem };
