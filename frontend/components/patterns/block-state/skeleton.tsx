import { cn } from "@/lib/utils/cn";
import type { ComponentProps } from "react";

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
    return (
        <div
            aria-hidden
            className={cn(
                "bg-muted animate-pulse rounded-md motion-reduce:animate-none",
                className,
            )}
            {...props}
        />
    );
}
