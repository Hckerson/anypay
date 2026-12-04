import type { StatusTone } from "@/lib/types/status-tone";

export type UsageStatus = "ok" | "warning" | "critical" | "over";

export interface UsageThresholds {
    critical?: number;
    warning?: number;
}

export interface UsageProjectionInput {
    daysElapsed: number;
    daysInPeriod: number;
    used: number;
}

export interface UsageStatusConfig {
    color: string;
    label: string;
    tone: StatusTone;
}

export type UsageKeyShape = "used" | "projected" | "over" | "limit";
