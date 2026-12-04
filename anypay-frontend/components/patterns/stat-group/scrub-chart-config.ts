export const scrubMargin = { top: 6, right: 6, bottom: 2, left: 6 };

export const scrubValueDomain = [
    (min: number) => min - (Math.abs(min) || 1) * 0.15,
    "dataMax",
] as const;

export const scrubPreviousLine = {
    activeDot: false,
    dataKey: "previous",
    dot: false,
    stroke: "var(--color-muted-foreground)",
    strokeDasharray: "3 3",
    strokeOpacity: 0.55,
    strokeWidth: 1.5,
    type: "monotone",
} as const;

export const scrubArea = {
    activeDot: false,
    dataKey: "value",
    dot: false,
    strokeWidth: 2,
    type: "monotone",
} as const;

export const scrubCursorColor = "var(--color-border-dark)";

export const scrubDot = {
    r: 3.5,
    stroke: "var(--color-card)",
    strokeWidth: 2,
} as const;
