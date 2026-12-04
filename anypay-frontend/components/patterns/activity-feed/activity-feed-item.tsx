"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export interface ActivityFeedItemProps extends ComponentProps<"li"> {
    connector?: boolean | "done";
}

export function ActivityFeedItem({
    children,
    className,
    connector = false,
    ...props
}: ActivityFeedItemProps) {
    return (
        <li
            className={cn(
                "relative flex gap-3 [&:last-child>[data-slot=activity-connector]]:hidden",
                className,
            )}
            {...props}
        >
            {connector && (
                <span
                    aria-hidden
                    data-slot="activity-connector"
                    className="bg-border absolute top-[calc(var(--activity-marker)+0.25rem)] bottom-1 left-[calc(var(--activity-marker)/2)] w-px -translate-x-1/2 overflow-hidden"
                >
                    <span
                        className={cn(
                            "bg-success absolute inset-x-0 top-0 transition-[height] duration-(--durations-slower) ease-(--timing-functions-out) motion-reduce:transition-none",
                            connector === "done" ? "h-full" : "h-0",
                        )}
                    />
                </span>
            )}
            {children}
        </li>
    );
}
