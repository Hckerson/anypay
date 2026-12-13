import type * as React from "react";
import { cn } from "@/lib/utils/cn";

export type SkeletonProps = React.ComponentProps<"div">;

function Skeleton({ className, ...props }: SkeletonProps) {
    return (
        <div
            data-slot="skeleton"
            className={cn(
                "animate-pulse rounded-lg bg-skeleton motion-reduce:animate-none",
                className,
            )}
            {...props}
        />
    );
}

export { Skeleton };
