"use client";

import { useBlockState } from "@/components/patterns/block-state";
import {
    getUsageStatus,
    projectedFill,
} from "@/components/patterns/usage-meter/usage-math";
import { usageStatusConfig } from "@/components/patterns/usage-meter/usage-status-config";
import { UsageTick } from "@/components/patterns/usage-meter/usage-tick";
import { useReveal } from "@/lib/hooks/use-reveal";
import type { UsageThresholds } from "@/lib/types/usage-meter";
import { cn } from "@/lib/utils/cn";

export interface UsageBarProps extends UsageThresholds {
    animated?: boolean;
    className?: string;
    color?: string;
    limit: number;
    mark?: number;
    overColor?: string;
    projected?: number;
    size?: "sm" | "md";
    used: number;
}

export function UsageBar({
    animated = true,
    className,
    color,
    critical,
    limit,
    mark,
    overColor = "var(--color-destructive)",
    projected,
    size = "md",
    used,
    warning,
}: UsageBarProps) {
    const { ref, revealed } = useReveal(animated);
    const state = useBlockState();

    if (state) {
        return (
            <div
                aria-hidden
                className={cn(
                    "bg-muted w-full rounded-full",
                    size === "md" ? "h-2.5" : "h-1.5",
                    state === "loading" &&
                        "animate-pulse motion-reduce:animate-none",
                    className,
                )}
            />
        );
    }

    const status = getUsageStatus(Math.min(used, limit), limit, {
        critical,
        warning,
    });
    const fill = color ?? usageStatusConfig[status].color;
    const top = Math.max(limit, used, projected ?? 0);
    const pastLimit = top > limit;
    const scale = (pastLimit ? top * 1.04 : top) || 1;
    const at = (value: number) => `${(Math.max(0, value) / scale) * 100}%`;
    const withinLimit = Math.min(used, limit);
    const overage = Math.max(0, used - limit);
    const projectedExtra =
        projected !== undefined ? Math.max(0, projected - used) : 0;

    return (
        <div
            ref={ref}
            aria-hidden
            className={cn(
                "relative w-full",
                size === "md" ? "h-2.5" : "h-1.5",
                className,
            )}
        >
            <div
                className="bg-muted flex h-full w-full overflow-hidden rounded-full transition-[clip-path] duration-(--durations-slower) ease-(--timing-functions-out) motion-reduce:transition-none"
                style={{ clipPath: `inset(0 ${revealed ? 0 : 100}% 0 0)` }}
            >
                <span
                    className="h-full transition-[width] duration-(--durations-slow) ease-(--timing-functions-out) motion-reduce:transition-none"
                    style={{ backgroundColor: fill, width: at(withinLimit) }}
                />
                {overage > 0 && (
                    <span
                        className="h-full"
                        style={{
                            backgroundColor: overColor,
                            width: at(overage),
                        }}
                    />
                )}
                {projectedExtra > 0 && (
                    <span
                        className="h-full"
                        style={{
                            background: projectedFill(
                                used + projectedExtra > limit
                                    ? overColor
                                    : fill,
                            ),
                            width: at(projectedExtra),
                        }}
                    />
                )}
            </div>
            {pastLimit && <UsageTick at={at(limit)} />}
            {mark !== undefined && <UsageTick at={at(Math.min(mark, scale))} />}
        </div>
    );
}
