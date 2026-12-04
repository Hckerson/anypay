"use client";

import type { ReactNode } from "react";
import { useBlockState } from "@/components/patterns/block-state";
import { cn } from "@/lib/utils/cn";

interface KPIChartProps {
    children: ReactNode;
    className?: string;
    label: string;
}

function KPIChart({ children, className, label }: KPIChartProps) {
    const state = useBlockState();

    return (
        <div
            role={state ? undefined : "img"}
            aria-label={state ? undefined : label}
            className={cn("w-full", className)}
        >
            {children}
        </div>
    );
}

export { KPIChart };
export type { KPIChartProps };
