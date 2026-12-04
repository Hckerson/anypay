"use client";

import type { ComponentProps } from "react";
import { SkeletonText, useBlockState } from "@/components/patterns/block-state";
import { cn } from "@/lib/utils/cn";

function StatValue({ children, className, ...props }: ComponentProps<"dd">) {
    const state = useBlockState();

    return (
        <dd
            className={cn(
                "text-4xl font-light tracking-tight whitespace-nowrap tabular-nums",
                className,
            )}
            {...props}
        >
            {state === "loading" ? (
                <SkeletonText className="w-[4em]" />
            ) : (
                children
            )}
        </dd>
    );
}

export { StatValue };
