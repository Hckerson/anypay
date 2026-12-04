import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

function Stat({ className, ...props }: ComponentProps<"div">) {
    return (
        <div
            className={cn(
                "flex min-w-0 flex-col gap-1 border-t pt-3 in-data-[slot=card]:border-t-0 in-data-[slot=card]:border-l in-data-[slot=card]:pt-0 in-data-[slot=card]:pl-6",
                className,
            )}
            {...props}
        />
    );
}

export { Stat };
