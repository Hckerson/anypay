import {
    getUsageShare,
    getUsageStatus,
    planUsageThresholds,
} from "@/components/patterns/usage-meter/usage-math";
import { StatusLabel } from "@/components/patterns/status-label";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils/cn";

export interface PlanUsageShareProps {
    className?: string;
    limit: number;
    used: number;
}

export function PlanUsageShare({
    className,
    limit,
    used,
}: PlanUsageShareProps) {
    const status = getUsageStatus(
        Math.min(used, limit),
        limit,
        planUsageThresholds,
    );
    const share = Math.min(100, getUsageShare(used, limit));
    return (
        <StatusLabel
            variant="text"
            tone={
                status === "ok"
                    ? "neutral"
                    : status === "warning"
                      ? "warning"
                      : "bad"
            }
            className={cn("tabular-nums", className)}
        >
            {`${formatPercent(share / 100, { maximumFractionDigits: 0 })} used`}
        </StatusLabel>
    );
}
