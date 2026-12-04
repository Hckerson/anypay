"use client";

import {
    BlockStateText,
    SkeletonText,
    useBlockState,
} from "@/components/patterns/block-state";
import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface UsageMeterValueProps {
    children?: ReactNode;
    className?: string;
}

export function UsageMeterValue({ children, className }: UsageMeterValueProps) {
    const state = useBlockState();

    return (
        <span
            className={cn(
                "text-4xl font-light tracking-tight tabular-nums",
                className,
            )}
        >
            {state === "loading" ? (
                <SkeletonText className="w-[4.5em]" />
            ) : state ? (
                <BlockStateText className="inline" variant="short" />
            ) : (
                children
            )}
        </span>
    );
}
