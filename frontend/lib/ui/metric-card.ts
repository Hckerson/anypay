import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { COSS_ALPHA_EDGE } from "@/lib/ui/edges";
import { cn } from "@/lib/utils/cn";

export const METRIC_SERIES_COLORS = ["var(--colors-chart-1)", "var(--colors-chart-2)", "var(--colors-chart-3)"] as const;

export const seriesColor = (index: number) => METRIC_SERIES_COLORS[index % METRIC_SERIES_COLORS.length];

export const METRIC_SPRING = { type: "spring", stiffness: 260, damping: 30 } as const;

export const METRIC_DOT_SPRING = { type: "spring", duration: 0.25, bounce: 0 } as const;

export const METRIC_INSTANT = { duration: 0 } as const;

export const metricSpring = (reduce: boolean) => (reduce ? METRIC_INSTANT : METRIC_SPRING);

export const metricLineTransition = (reduce: boolean) => ({
    ...metricSpring(reduce),
    pathLength: reduce ? METRIC_INSTANT : { duration: MOTION_DURATION.slower, ease: MOTION_EASE.out },
});

export const metricCaptionTransition = (instant: boolean) => ({
    duration: instant ? 0 : MOTION_DURATION.fast,
    ease: MOTION_EASE.out,
});

export const METRIC_FADE = { duration: MOTION_DURATION.fast } as const;

export const STATS_FRAME_OUTER = "@container mx-auto w-full max-w-page";

export const STATS_FRAME = "flex flex-col gap-5 px-4 pt-5 pb-28 @3xl:px-6 @3xl:pt-6";

export const METRIC = {
    card: `w-full max-w-(--sizes-devl-metric-card) rounded-card border ${COSS_ALPHA_EDGE.border} bg-card p-5 text-card-foreground shadow-(--shadows-devl-card)`,
    head: "flex flex-wrap items-start justify-between gap-3",
    lead: "flex min-w-0 flex-col gap-1.5",
    title: "font-body text-base font-normal tracking-normal text-muted-foreground [font-variation-settings:normal]",
    headline: "text-h2 font-semibold tracking-tight",
    meta: "flex items-center gap-2 text-caption",
    chip: "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium tabular-nums",
    up: "bg-success/10 text-success",
    down: "bg-error/10 text-error",
    chipIcon: "size-3",
    caption: "text-muted-foreground",
    plot: "relative mt-4 h-(--sizes-devl-metric-plot) cursor-crosshair touch-pan-y rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring",
    pending: "opacity-60 transition-opacity duration-(--durations-fast) ease-(--timing-functions-out)",
    grid: COSS_ALPHA_EDGE.stroke,
    tick: "fill-muted-foreground text-micro font-normal tracking-normal tabular-nums",
    xTick: "fill-muted-foreground text-micro font-normal tracking-normal",
    crosshair: "stroke-foreground/25",
    dot: "stroke-card",
    zero: "pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-caption text-muted-foreground",
    tip: `pointer-events-none absolute top-0 left-0 z-10 min-w-36 rounded-xl border ${COSS_ALPHA_EDGE.border} bg-popover p-2.5 text-caption text-popover-foreground shadow-(--shadows-devl-tip) transition-[translate] duration-(--durations-normal) ease-(--timing-functions-out)`,
    tipTitle: "mb-1.5 font-medium",
    tipRows: "flex flex-col gap-1",
    tipRow: "flex items-center gap-2",
    swatch: "size-2 rounded-full",
    tipName: "text-muted-foreground",
    tipValue: "ms-auto font-medium tabular-nums",
    footer: "mt-3 flex flex-wrap items-center gap-1.5",
    pillOff: "border-foreground/4 dark:border-foreground/3",
    tableToggle: "ms-auto aria-pressed:bg-muted",
    note: "mt-2 text-caption text-muted-foreground",
    errorFrame: "w-full max-w-(--sizes-devl-metric-card)",
} as const;

export const METRIC_PILL = cn(
    `relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border ${COSS_ALPHA_EDGE.border} px-2.5 text-caption outline-none`,
    "transition-[opacity,background-color,scale] duration-(--durations-fast) ease-(--timing-functions-out)",
    "after:absolute after:-inset-y-0.5 after:inset-x-0 hover:bg-wash-hover focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.97] pointer-coarse:h-11",
);

export const METRIC_PERIOD_ROOT = "min-h-0 gap-x-0.5 rounded-lg border-0 bg-muted p-0.5 shadow-none dark:bg-muted";

export const METRIC_PERIOD_ITEM = cn(
    "h-8.5 min-h-0 rounded-ndeko-md border border-transparent px-2 text-caption font-medium tabular-nums text-muted-foreground sm:h-7.5",
    "transition-[color,background-color,box-shadow] hover:text-muted-foreground data-checked:font-medium data-checked:text-foreground dark:text-muted-foreground dark:data-checked:text-foreground pointer-coarse:h-11",
);

export const METRIC_PERIOD_INDICATOR = "rounded-ndeko-md border-0 bg-background shadow-(--shadows-devl-indicator) dark:border-0 dark:bg-foreground/8";

export const METRIC_TABLE = {
    wrap: "mt-4 overflow-x-auto",
    table: "w-full text-caption tabular-nums",
    caption: "sr-only",
    head: `border-b ${COSS_ALPHA_EDGE.border} text-left text-muted-foreground`,
    th: "px-2 py-1.5 font-medium first:ps-0 last:pe-0 [&:not(:first-child)]:text-right",
    row: `border-b ${COSS_ALPHA_EDGE.border} last:border-b-0`,
    rowHead: "px-2 py-1.5 text-left font-normal text-muted-foreground first:ps-0",
    cell: "px-2 py-1.5 text-right last:pe-0",
    total: "px-2 py-1.5 text-right font-medium last:pe-0",
    key: "flex items-center justify-end gap-1.5",
} as const;

export const METRIC_SKELETON = {
    line: "h-5 w-20 rounded-md",
    headline: "h-8 w-28 rounded-md",
    meta: "h-5 w-40 rounded-md",
    tabs: "h-8.5 w-28 rounded-lg sm:h-7.5",
    plot: "mt-4 h-(--sizes-devl-metric-plot) w-full rounded-lg",
    pill: "h-7 w-20 rounded-full",
} as const;

export const METRIC_SKELETON_PILLS = ["organic", "paid", "referral", "table"] as const;
