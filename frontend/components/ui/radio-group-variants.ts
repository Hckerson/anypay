import { cva } from "class-variance-authority";

export const radioTone = cva("", {
    variants: {
        tone: {
            accent: "[--radio-color:var(--colors-accent)] [--radio-edge:var(--colors-accent-dark)] [--radio-wash:var(--colors-accent-light)]",
            success:
                "[--radio-color:var(--colors-success)] [--radio-edge:var(--colors-success)] [--radio-wash:var(--colors-success-light)]",
            info: "[--radio-color:var(--colors-info)] [--radio-edge:var(--colors-info)] [--radio-wash:var(--colors-info-light)]",
            error: "[--radio-color:var(--colors-error)] [--radio-edge:var(--colors-error)] [--radio-wash:var(--colors-error-light)]",
        },
    },
    defaultVariants: { tone: "accent" },
});

export const radioGroupClass =
    "flex gap-(--gaps-md) data-vertical:flex-col data-horizontal:flex-row data-horizontal:flex-wrap";

export const radioItem = cva(
    [
        "group/radio relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border",
        "border-input bg-background-alt shadow-sm",
        "transition-[border-color,border-width,box-shadow] duration-(--durations-fast)",
        "hover:not-data-disabled:not-data-checked:border-text-muted",
        "data-checked:border-(--radio-color)",
        "aria-invalid:border-error",
        "data-disabled:cursor-not-allowed data-disabled:opacity-disabled",
        "after:absolute after:-inset-[calc((var(--sizes-touch-min)-100%)/2)] after:content-['']",
    ],
    {
        variants: {
            size: {
                sm: "size-3.5",
                md: "size-icon-sm data-checked:border-[1.5px]",
                lg: "size-icon-md data-checked:border-2",
            },
        },
        defaultVariants: { size: "md" },
    },
);

export const radioIndicatorClass = [
    "pointer-events-none size-[46%] rounded-full bg-(--radio-color)",
    "scale-0 transition-transform duration-(--durations-normal) ease-spring",
    "data-checked:scale-100 motion-reduce:transition-none",
].join(" ");

export const radioCard = cva(
    [
        "group/card relative flex min-h-touch-min w-full min-w-0 cursor-pointer items-start gap-(--gaps-md) overflow-hidden",
        "rounded-lg border p-(--paddings-md) text-start select-none",
        "border-border bg-card shadow-sm",
        "transition-[border-color,background-color,box-shadow] duration-(--durations-fast)",
        "hover:not-data-disabled:not-data-checked:border-border-dark",
        "active:not-data-disabled:not-data-checked:bg-wash-active",
        "data-disabled:cursor-not-allowed data-disabled:bg-background-muted data-disabled:shadow-none",
    ],
    {
        variants: {
            appearance: {
                outline:
                    "data-checked:border-(--radio-edge) data-checked:shadow-[0_0_0_1px_var(--radio-edge)]",
                filled: "data-checked:border-(--radio-edge) data-checked:bg-(--radio-wash)",
                dither: "data-checked:border-(--radio-edge)",
            },
        },
        defaultVariants: { appearance: "outline" },
    },
);

export const radioCardParts = {
    dot: [
        "relative z-10 mt-0.5 inline-flex size-icon-sm shrink-0 items-center justify-center rounded-full border border-input bg-background-alt",
        "transition-[border-color,border-width] duration-(--durations-fast)",
        "group-data-checked/card:border-[1.5px] group-data-checked/card:border-(--radio-color)",
        "group-data-disabled/card:opacity-disabled",
    ].join(" "),
    dotFill: [
        "size-[46%] rounded-full bg-(--radio-color)",
        "scale-0 transition-transform duration-(--durations-normal) ease-spring",
        "group-data-checked/card:scale-100 motion-reduce:transition-none",
    ].join(" "),
    body: "relative z-10 flex min-w-0 flex-1 flex-col gap-0.5",
    title: "flex items-center gap-(--gaps-xs) text-sm font-medium text-text",
    tick: [
        "size-icon-sm shrink-0 text-(--radio-edge)",
        "scale-50 opacity-0 transition-[opacity,scale] duration-(--durations-normal) ease-spring",
        "group-data-checked/card:scale-100 group-data-checked/card:opacity-100 motion-reduce:transition-none",
    ].join(" "),
    description: "text-caption text-text-muted",
    aside: "relative z-10 ms-auto shrink-0 text-sm font-medium tabular-nums text-text",
    ramp: "pointer-events-none absolute inset-0",
    band: [
        "absolute inset-y-0 end-0 bg-(--radio-color)",
        "[clip-path:inset(0_0_0_100%)] rtl:[clip-path:inset(0_100%_0_0)]",
        "transition-[clip-path] duration-(--durations-slow) ease-out",
        "group-data-checked/card:[clip-path:inset(0_0_0_0)] motion-reduce:transition-none",
    ].join(" "),
} as const;
