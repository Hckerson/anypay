import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

function DataTableFooter({ className, ...props }: ComponentProps<"tfoot">) {
    return (
        <tfoot
            role="rowgroup"
            className={cn("border-t font-medium", className)}
            {...props}
        />
    );
}

export { DataTableFooter };
