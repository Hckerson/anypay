import type { ReactNode } from "react";

export type StatFormatter = (value: number) => string;

export interface StatMetric {
    changeType?: "percent" | "points" | "count";
    detail?: ReactNode;
    formatter?: StatFormatter;
    goodDirection?: "up" | "down";
    key: string;
    label: string;
    previous?: number;
    tone?: "bad" | "warning";
    value: number;
}
