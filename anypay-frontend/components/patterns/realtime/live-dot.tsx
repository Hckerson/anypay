"use client";

import { cn } from "@/lib/utils/cn";

export function LiveDot({
    className,
    paused = false,
}: {
    className?: string;
    paused?: boolean;
}) {
    return (
        <span
            aria-hidden
            className={cn("relative flex size-1.5 shrink-0", className)}
        >
            {!paused && (
                <span className="absolute inline-flex size-full rounded-full bg-current opacity-60 motion-safe:animate-ping" />
            )}
            <span className="relative inline-flex size-1.5 rounded-full bg-current" />
        </span>
    );
}
