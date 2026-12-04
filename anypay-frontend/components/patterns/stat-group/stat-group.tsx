"use client";

import type { ComponentProps } from "react";
import {
    BlockStateText,
    useBlockState,
} from "@/components/patterns/block-state";
import { cn } from "@/lib/utils/cn";

function StatGroup({ className, ...props }: ComponentProps<"dl">) {
    const state = useBlockState();

    if (state === "error" || state === "empty") {
        return (
            <div
                data-slot="stat-group"
                className="border-t pt-3 in-data-[slot=card]:first:border-t-0 in-data-[slot=card]:first:pt-0"
            >
                <BlockStateText
                    className="text-4xl font-light tracking-tight"
                    variant="short"
                />
            </div>
        );
    }

    return (
        <dl
            data-slot="stat-group"
            className={cn(
                "grid gap-x-6 gap-y-5 in-data-[slot=card]:-ml-[calc(1.5rem+1px)] in-data-[slot=card]:[clip-path:inset(-100vh_-100vw_-100vh_calc(1.5rem+1px))] in-data-[slot=card]:first:*:border-t-0 in-data-[slot=card]:first:*:pt-0",
                className,
            )}
            {...props}
        />
    );
}

export { StatGroup };
