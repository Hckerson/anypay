"use client";

import type { ComponentProps } from "react";
import { SkeletonText, useBlockState } from "@/components/patterns/block-state";
import { cn } from "@/lib/utils/cn";

function StatLabel({ children, className, ...props }: ComponentProps<"dt">) {
    const state = useBlockState();

    return (
        <dt
            className={cn("text-muted-foreground text-sm", className)}
            {...props}
        >
            {state === "loading" ? (
                <>
                    <SkeletonText className="w-20" />
                    <span className="sr-only">Loading</span>
                </>
            ) : (
                children
            )}
        </dt>
    );
}

export { StatLabel };
