import type { WorkloadBarPart } from "@/lib/types/team";

export const workloadFill = "var(--color-chart-2)";
export const workloadOpenFill =
    "color-mix(in oklab, var(--color-chart-2) 35%, transparent)";
export const workloadOverFill =
    "repeating-linear-gradient(135deg, var(--color-warning) 0 3px, color-mix(in oklab, var(--color-warning) 45%, var(--color-background)) 3px 6px)";

export function splitAt(parts: WorkloadBarPart[], limit: number) {
    const within: WorkloadBarPart[] = [];
    let used = 0;
    let over = 0;
    for (const part of parts) {
        const value = part.done
            ? part.value
            : Math.max(0, Math.min(part.value, limit - used));
        if (value > 0) within.push({ fill: part.fill, value });
        over += part.value - value;
        used += part.value;
    }
    return { over, within };
}
