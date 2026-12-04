import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

function KPITitle({ className, ...props }: ComponentProps<"p">) {
    return (
        <p
            data-slot="kpi-title"
            className={cn("text-muted-foreground text-sm", className)}
            {...props}
        />
    );
}

export { KPITitle };
