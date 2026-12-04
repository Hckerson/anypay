"use client";

import { useBlockState } from "@/components/patterns/block-state/block-state-context";
import { BlockStateText } from "@/components/patterns/block-state/block-state-text";
import { SkeletonText } from "@/components/patterns/block-state/skeleton-text";
import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface BlockStateRowsProps {
    className?: string;
    emptyMessage?: ReactNode;
    rows?: number;
    skeleton?: ReactNode;
}

export function BlockStateRows({
    className,
    emptyMessage,
    rows = 4,
    skeleton,
}: BlockStateRowsProps) {
    const state = useBlockState();
    if (!state) return null;

    if (state !== "loading") {
        return (
            <BlockStateText
                className={cn("py-2.5 text-sm", className)}
                emptyMessage={emptyMessage}
            />
        );
    }

    if (skeleton) {
        return (
            <div data-slot="block-state-rows">
                <span className="sr-only">Loading</span>
                <div aria-hidden>{skeleton}</div>
            </div>
        );
    }

    return (
        <div data-slot="block-state-rows" className={className}>
            <span className="sr-only">Loading</span>
            <ul aria-hidden className="flex flex-col">
                {Array.from({ length: rows }, (_, index) => (
                    <li
                        key={index}
                        className="flex items-center gap-4 border-b py-2.5 text-sm last:border-b-0"
                    >
                        <SkeletonText className="w-1/3" />
                        <SkeletonText className="ml-auto w-16" />
                    </li>
                ))}
            </ul>
        </div>
    );
}
