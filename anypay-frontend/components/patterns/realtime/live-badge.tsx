"use client";

import { StatusLabel } from "@/components/patterns/status-label";
import { LiveDot } from "@/components/patterns/realtime/live-dot";

export interface LiveBadgeProps {
    className?: string;
    label?: string;
    paused?: boolean;
}

export function LiveBadge({
    className,
    label = "Live",
    paused = false,
}: LiveBadgeProps) {
    return (
        <StatusLabel
            tone={paused ? "neutral" : "good"}
            className={className}
            indicator={<LiveDot paused={paused} />}
        >
            {paused ? "Paused" : label}
        </StatusLabel>
    );
}
