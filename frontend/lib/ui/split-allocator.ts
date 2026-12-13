import type { ChipTone, FieldValidationState } from "@/lib/types";

export const FOCUS_RING = "outline-none focus-visible:ring-3 focus-visible:ring-focus/50";

export const CHIP_BASE = "inline-flex max-w-full items-center truncate rounded-md border px-2 py-0.5 text-micro font-medium tracking-normal";

export const CHIP_TONE: Record<ChipTone, string> = {
    warning: "border-warning-fill/40 bg-warning-fill/10 text-warning",
    failed: "border-error-fill/40 bg-error-fill/10 text-error",
    passed: "border-success-fill/35 bg-success-fill/10 text-success",
    neutral: "border-border bg-muted/50 text-muted-foreground",
};

export const CONSEQUENCE_TONE: Record<Extract<FieldValidationState, "warning" | "failed" | "passed">, string> = {
    failed: "text-error",
    warning: "text-warning",
    passed: "text-success",
};

export const FIX_BUTTON = [
    "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-warning-fill/40 bg-background/80 px-2 text-micro font-medium tracking-normal normal-case text-warning",
    "transition-colors duration-(--durations-fast) ease-(--timing-functions-smooth) hover:bg-warning-fill/10",
    FOCUS_RING,
].join(" ");

export const FIX_BUTTON_ERROR = "border-error-fill/40 text-error hover:bg-error-fill/10";

export const SPLIT_EVEN = [
    "inline-flex h-control-sm cursor-pointer items-center rounded-md px-3 text-base font-medium",
    "transition-colors duration-(--durations-fast) ease-(--timing-functions-smooth) hover:bg-wash-hover",
    FOCUS_RING,
].join(" ");

export const SPLIT_BAR = "flex h-2 overflow-hidden rounded-full bg-muted";

export const SPLIT_BAR_OVER = "ring-2 ring-error-fill/60";

export const SPLIT_SEGMENT =
    "h-full bg-primary first:rounded-s-full transition-[width] duration-(--durations-fast) ease-(--timing-functions-smooth)";

export const SPLIT_GIVE = [
    "h-7 shrink-0 cursor-pointer rounded-md border border-dashed border-border px-2 text-caption font-medium figure text-muted-foreground",
    "transition-colors duration-(--durations-fast) ease-(--timing-functions-smooth) hover:border-solid hover:bg-wash-hover hover:text-text",
    FOCUS_RING,
].join(" ");

export const SPLIT_FIELD = [
    "flex h-control-md w-28 shrink-0 items-center rounded-md border border-border bg-transparent shadow-xs dark:bg-border-dark/30",
    "transition-[color,box-shadow] duration-(--durations-fast) ease-(--timing-functions-smooth)",
    "focus-within:border-focus focus-within:ring-3 focus-within:ring-focus/50 data-warning:border-warning-fill",
].join(" ");

export const SPLIT_INPUT = "h-full w-full min-w-0 bg-transparent px-3 text-end text-lg figure outline-none placeholder:text-muted-foreground md:text-base";

export const SPLIT_STATUS_TONE = {
    done: "text-success",
    warn: "text-warning",
    error: "text-error",
} as const;

export type SplitStatusTone = keyof typeof SPLIT_STATUS_TONE;
