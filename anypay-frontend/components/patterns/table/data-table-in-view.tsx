import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

function DataTableInView({ className, ...props }: ComponentProps<"div">) {
    return (
        <div
            data-slot="data-table-in-view"
            className={cn(
                "sticky start-[var(--data-table-inset,0.75rem)] w-[calc(var(--data-table-visible-width,100%)_-_2*var(--data-table-inset,0.75rem))]",
                className,
            )}
            {...props}
        />
    );
}

export { DataTableInView };
