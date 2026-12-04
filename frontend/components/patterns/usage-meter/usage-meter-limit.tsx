"use client";

import { useBlockState } from "@/components/patterns/block-state";
import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface UsageMeterLimitProps {
    children: ReactNode;
    className?: string;
}

export function UsageMeterLimit({ children, className }: UsageMeterLimitProps) {
    const state = useBlockState();
    if (state) return null;
    return (
        <span className={cn("text-muted-foreground text-sm", className)}>
            {children}
        </span>
    );
}
