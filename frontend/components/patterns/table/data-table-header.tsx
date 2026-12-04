import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

function DataTableHeader({ className, ...props }: ComponentProps<"thead">) {
    return (
        <thead
            role="rowgroup"
            className={cn("border-b", className)}
            {...props}
        />
    );
}

export { DataTableHeader };
