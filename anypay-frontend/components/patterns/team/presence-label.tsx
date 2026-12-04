"use client";

import type { Presence } from "@/lib/types/team";
import {
    StatusLabel,
    type StatusLabelProps,
} from "@/components/patterns/status-label";
import { presenceConfig } from "@/components/patterns/team/presence";

export interface PresenceLabelProps extends Omit<StatusLabelProps, "tone"> {
    presence: Presence;
}

export function PresenceLabel({
    children,
    presence,
    ...props
}: PresenceLabelProps) {
    const config = presenceConfig[presence];
    return (
        <StatusLabel tone={config.tone} {...props}>
            {children ?? config.label}
        </StatusLabel>
    );
}
