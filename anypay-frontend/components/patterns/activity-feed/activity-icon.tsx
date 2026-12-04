"use client";

import type { ReactNode } from "react";
import type { ActivityTone } from "@/lib/types/activity";
import { activityToneClasses } from "@/components/patterns/activity-feed/activity-tones";
import { cn } from "@/lib/utils/cn";

export function ActivityIcon({
    className,
    icon,
    tone = "neutral",
}: {
    className?: string;
    icon: ReactNode;
    tone?: ActivityTone;
}) {
    return (
        <span
            aria-hidden
            className={cn(
                "ring-card relative flex size-(--activity-marker) shrink-0 items-center justify-center rounded-full ring-4 [&_svg]:size-4",
                activityToneClasses[tone],
                className,
            )}
        >
            {icon}
        </span>
    );
}
