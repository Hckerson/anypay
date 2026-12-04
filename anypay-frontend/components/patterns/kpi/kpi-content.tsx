import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

function KPIContent({ className, ...props }: ComponentProps<"div">) {
    return (
        <div
            data-slot="kpi-content"
            className={cn("flex flex-1 flex-col justify-between", className)}
            {...props}
        />
    );
}

export { KPIContent };
