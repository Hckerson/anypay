import { formatCompact, formatNumber } from "@/lib/format";
import type {
    UsageProjectionInput,
    UsageStatus,
    UsageThresholds,
} from "@/lib/types/usage-meter";

export function getUsageShare(used: number, limit: number) {
    if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0)
        return 0;
    return (Math.max(0, used) / limit) * 100;
}

export function getUsageStatus(
    used: number,
    limit: number,
    { critical = 95, warning = 80 }: UsageThresholds = {},
): UsageStatus {
    const share = getUsageShare(used, limit);
    if (share > 100) return "over";
    if (share >= critical) return "critical";
    if (share >= warning) return "warning";
    return "ok";
}

export const planUsageThresholds = {
    critical: 90,
    warning: 75,
} satisfies UsageThresholds;

export function projectUsage({
    daysElapsed,
    daysInPeriod,
    used,
}: UsageProjectionInput) {
    if (daysElapsed <= 0) return used;
    return (used / daysElapsed) * daysInPeriod;
}

export function getDaysLeft(remaining: number, dailyBurn: number) {
    return dailyBurn > 0 ? Math.max(0, remaining) / dailyBurn : Infinity;
}

export function formatUsage(
    value: number,
    unit?: string,
    { compact = false } = {},
) {
    const number = compact ? formatCompact(value) : formatNumber(value);
    return unit ? `${number} ${unit}` : number;
}

export function projectedFill(color: string) {
    return `repeating-linear-gradient(-45deg, color-mix(in oklab, ${color} 55%, transparent) 0 2px, color-mix(in oklab, ${color} 18%, transparent) 2px 5px)`;
}
