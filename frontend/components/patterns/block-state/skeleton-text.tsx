import { cn } from "@/lib/utils/cn";
import type { ComponentProps } from "react";

export function SkeletonText({ className, ...props }: ComponentProps<"span">) {
    return (
        <span
            aria-hidden
            className={cn(
                "bg-muted inline-block h-[0.8em] max-w-full animate-pulse rounded-sm align-middle motion-reduce:animate-none",
                className,
            )}
            {...props}
        />
    );
}
