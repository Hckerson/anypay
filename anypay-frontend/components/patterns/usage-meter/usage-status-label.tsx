"use client";

import { useBlockState } from "@/components/patterns/block-state";
import {
    StatusLabel,
    type StatusLabelProps,
} from "@/components/patterns/status-label";
import { usageStatusConfig } from "@/components/patterns/usage-meter/usage-status-config";
import type { UsageStatus } from "@/lib/types/usage-meter";

export interface UsageStatusLabelProps {
    className?: string;
    label?: string;
    status: UsageStatus;
    variant?: StatusLabelProps["variant"];
}

export function UsageStatusLabel({
    className,
    label,
    status,
    variant,
}: UsageStatusLabelProps) {
    const state = useBlockState();
    if (state) return null;
    const config = usageStatusConfig[status];
    return (
        <StatusLabel className={className} tone={config.tone} variant={variant}>
            {label ?? config.label}
        </StatusLabel>
    );
}
