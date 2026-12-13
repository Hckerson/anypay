import { cva } from "class-variance-authority";

export type SegmentedControlSize = "sm" | "default" | "lg";

export const segmentedControlVariants = cva(
    [
        "relative z-0 flex w-fit max-w-full items-center justify-start gap-x-0.5 rounded-cubby-lg border border-transparent bg-muted p-1 text-muted-foreground shadow-segmented-inset dark:bg-card",
        "outline-0 outline-transparent outline-solid outline-offset-0 transition-[border-color,outline-width,outline-offset,outline-color] duration-(--durations-fast) ease-(--timing-functions-out) motion-reduce:transition-none",
        "data-disabled:pointer-events-none data-disabled:opacity-disabled",
        "aria-invalid:border-error aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-error/50 data-invalid:border-error data-invalid:outline-2 data-invalid:outline-offset-2 data-invalid:outline-error/50",
        "focus-within:aria-invalid:border-error focus-within:aria-invalid:outline-error/50 focus-within:data-invalid:border-error focus-within:data-invalid:outline-error/50",
    ],
    {
        defaultVariants: { size: "default" },
        variants: { size: { sm: "min-h-8", default: "min-h-9", lg: "min-h-10" } },
    },
);

export const segmentedControlItemVariants = cva(
    [
        "relative flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap break-keep px-3 text-base font-normal text-foreground outline-none dark:text-secondary-foreground/66",
        "transition-[color] duration-(--durations-normal) ease-(--timing-functions-out) hover:text-foreground data-checked:font-medium data-checked:text-foreground dark:data-checked:text-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 forced-colors:focus-visible:outline-[Highlight] data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:size-4 [&_svg]:shrink-0",
    ],
    {
        defaultVariants: { size: "default" },
        variants: { size: { sm: "min-h-5.5", default: "min-h-6.5", lg: "min-h-7.5" } },
    },
);

export const segmentedControlIndicatorClass = [
    "pointer-events-none absolute top-(--active-tab-top) left-0 -z-1 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left)",
    "rounded-sm border border-transparent bg-background opacity-0 shadow-xs data-ready:opacity-100 dark:border-border/10 dark:bg-secondary",
    "transition-[translate,width] duration-(--durations-normal) ease-(--timing-functions-out) motion-reduce:transform-none motion-reduce:transition-none",
].join(" ");
