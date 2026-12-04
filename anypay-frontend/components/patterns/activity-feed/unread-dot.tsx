"use client";

import { cn } from "@/lib/utils/cn";

export function UnreadDot({
    className,
    label = "Unread",
}: {
    className?: string;
    label?: string;
}) {
    return (
        <span
            className={cn("bg-info size-1.5 shrink-0 rounded-full", className)}
        >
            <span className="sr-only">{label}</span>
        </span>
    );
}
