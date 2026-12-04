export type KPIFormatter = (value: number) => string;

export type KPIFormat =
    "number" | "compact" | "currency" | "currency-compact" | "percent";

export interface KPIChangeInput {
    changeType?: "percent" | "points" | "count";
    previous?: number;
    value?: number;
}
