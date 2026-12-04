const chartTextStyle = { fontSize: "var(--font-sizes-xs)" } as const;

const chartAxisProps = {
    axisLine: false,
    tickLine: false,
    tickMargin: 8,
    tick: { fill: "var(--color-muted-foreground)", style: chartTextStyle },
} as const;

const chartGridProps = {
    stroke: "var(--color-border)",
    strokeDasharray: "3 3",
    vertical: false,
} as const;

const chartTimeGridProps = {
    horizontal: false,
    stroke: "var(--color-border)",
    strokeOpacity: 0.5,
} as const;

const chartValueAxisWidth = 48;

const chartBarCursor = {
    fill: "var(--color-muted)",
    fillOpacity: 0.5,
} as const;

const chartLineCursor = { stroke: "var(--color-border)" } as const;

const chartActiveDot = {
    r: 4,
    stroke: "var(--color-background)",
    strokeWidth: 2,
} as const;

const chartReferenceColor =
    "color-mix(in oklab, var(--color-foreground) 40%, transparent)";

const chartReferenceProps = {
    stroke: chartReferenceColor,
    strokeDasharray: "3 3",
} as const;

const chartReferenceLabel = {
    fill: "var(--color-muted-foreground)",
    style: chartTextStyle,
} as const;

function chartReferenceLineLabel(value: string) {
    return {
        ...chartReferenceLabel,
        value,
        position: "insideBottomLeft",
        dy: -4,
    } as const;
}

function chartInitialTick(value: string) {
    return String(value).charAt(0);
}

function chartSeriesKey(dataKey: unknown, index: number) {
    return typeof dataKey === "string" || typeof dataKey === "number"
        ? dataKey
        : index;
}

function chartFadedColor(color: string, percent = 30) {
    return `color-mix(in oklab, ${color} ${percent}%, transparent)`;
}

function chartHatchFill(color: string) {
    return `repeating-linear-gradient(-45deg, color-mix(in oklab, ${color} 55%, transparent) 0 2px, color-mix(in oklab, ${color} 18%, transparent) 2px 5px)`;
}

const NICE_STEPS = [1, 2, 2.5, 5];

function chartNiceTicks(max: number, intervals = 5) {
    const target = Math.max(max, 0) * 1.05 || 1;
    const scale = 10 ** Math.floor(Math.log10(target / intervals));
    const step =
        [...NICE_STEPS, 10]
            .map((nice) => nice * scale)
            .find((candidate) => target / candidate <= intervals) ?? 10 * scale;
    return Array.from({ length: Math.ceil(target / step) + 1 }, (_, index) =>
        Number((index * step).toPrecision(12)),
    );
}

export {
    chartTextStyle,
    chartActiveDot,
    chartAxisProps,
    chartBarCursor,
    chartFadedColor,
    chartGridProps,
    chartHatchFill,
    chartInitialTick,
    chartLineCursor,
    chartNiceTicks,
    chartReferenceColor,
    chartReferenceLabel,
    chartReferenceLineLabel,
    chartReferenceProps,
    chartSeriesKey,
    chartTimeGridProps,
    chartValueAxisWidth,
};
