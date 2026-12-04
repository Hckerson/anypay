"use client";

import { useReveal } from "@/lib/hooks/use-reveal";
import { cn } from "@/lib/utils/cn";

type LeaderboardBarProps = {
    animated?: boolean;
    className?: string;
    delay?: number;
    value: number;
};

function LeaderboardBar({
    animated = true,
    className,
    delay = 0,
    value,
}: LeaderboardBarProps) {
    const { ref, revealed } = useReveal(animated);

    const safeValue = Number.isFinite(value) ? value : 0;
    const normalized = Math.min(100, Math.max(0, safeValue));

    return (
        <div
            ref={ref}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
        >
            <div
                className={cn(
                    "bg-chart-2/18 h-full rounded-[inherit] transition-[width] duration-(--durations-slower) ease-(--timing-functions-out) motion-reduce:transition-none",
                    className,
                )}
                style={{
                    transitionDelay: animated ? `${delay}ms` : undefined,
                    width: `${!animated || revealed ? normalized : 0}%`,
                }}
            />
        </div>
    );
}

export { LeaderboardBar };
export type { LeaderboardBarProps };
