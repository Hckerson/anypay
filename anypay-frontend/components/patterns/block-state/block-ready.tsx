"use client";

import { useBlockState } from "@/components/patterns/block-state/block-state-context";
import { SkeletonText } from "@/components/patterns/block-state/skeleton-text";
import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface BlockReadyProps {
    children: ReactNode;
    className?: string;
}

export function BlockReady({ children, className }: BlockReadyProps) {
    const state = useBlockState();
    if (!state) return children;
    if (state !== "loading") return null;
    return (
        <span className={cn("block", className)}>
            <SkeletonText className="w-2/3" />
        </span>
    );
}
