import { cva } from "class-variance-authority";

export const selectTriggerVariants = cva(
    [
        "group/select-trigger relative inline-flex w-fit items-center justify-between gap-2.5 rounded-cubby-lg border border-transparent",
        "focus-visible:outline-focus ease-out outline-0 -outline-offset-1 outline-transparent transition-[outline-width,outline-color] duration-(--durations-fast) outline-solid focus-visible:outline-2 focus-visible:-outline-offset-1",
        "aria-invalid:outline-destructive aria-invalid:outline-2 aria-invalid:-outline-offset-1 aria-invalid:outline-solid",
        "text-lg font-normal whitespace-nowrap sm:not-pointer-coarse:text-base",
        "data-placeholder:text-muted-foreground",
        "[&_svg:not([class*='text-'])]:text-muted-foreground",
        "*:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 *:data-[slot=select-value]:overflow-hidden",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "data-disabled:pointer-events-none data-disabled:opacity-60",
        "cursor-pointer select-none",
    ],
    {
        variants: {
            variant: {
                default: "border-border-dark bg-wash-hover hover:bg-wash-active data-popup-open:bg-wash-active",
                outline: "bg-card border-border-dark bg-clip-padding hover:bg-wash-hover data-popup-open:bg-wash-hover",
                ghost: "border-transparent bg-transparent text-muted-foreground hover:bg-wash-hover hover:text-foreground data-popup-open:bg-wash-hover data-popup-open:text-foreground group-hover/select-trigger:[&_svg:not([class*='text-'])]:text-foreground",
            },
            size: {
                default: "h-10 px-3.5 pr-2.5 py-2 sm:not-pointer-coarse:h-9",
                sm: "h-9 px-3 pr-2 py-1.5 sm:not-pointer-coarse:h-8",
                "dense-sm": "h-7 gap-2 px-2 pr-1.5 text-caption sm:not-pointer-coarse:text-caption pointer-coarse:h-touch-min",
                dense: "h-8 gap-2 px-2.5 pr-2 text-sm sm:not-pointer-coarse:text-sm pointer-coarse:h-touch-min",
                "dense-lg": "h-9 gap-2 px-3 pr-2 text-sm sm:not-pointer-coarse:text-sm pointer-coarse:h-touch-min",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);

export const SELECT_POSITIONER = "z-(--z-indices-popover) select-none";

export const SELECT_POPUP = [
    "relative flex flex-col overflow-clip rounded-xl text-popover-foreground",
    "bg-popover shadow-surface-3 [--popup-surface:var(--colors-background-alt)] after:pointer-events-none after:absolute after:inset-0 after:z-2 after:rounded-[inherit] after:shadow-surface-rim-3",
    "max-w-(--available-width) min-w-(--anchor-width) not-data-[side=none]:max-h-(--available-height)",
    "origin-(--transform-origin) transition-[transform,scale,opacity] duration-(--durations-fast) ease-(--timing-functions-out)",
    "data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0",
].join(" ");

export const SELECT_SCROLL = "max-h-80 in-data-[side=none]:max-h-full";

export const SELECT_SCROLL_CONTENT = "in-data-[side=none]:h-full";

export const SELECT_LIST = "rounded-xl";

export const SELECT_SCROLL_ARROW =
    "z-1 flex w-full cursor-default items-center justify-center from-(--popup-surface,var(--colors-background-alt)) from-50% to-transparent py-0.5";

export const SELECT_SCROLL_UP = `${SELECT_SCROLL_ARROW} top-0 rounded-t-xl bg-linear-to-b`;

export const SELECT_SCROLL_DOWN = `${SELECT_SCROLL_ARROW} bottom-0 rounded-b-xl bg-linear-to-t`;

export const SELECT_ITEM = [
    "relative mx-1 grid cursor-default grid-cols-[1fr_var(--sizes-icon-sm)] items-center gap-2 rounded-lg px-2.5 py-1.5 text-base text-text outline-none select-none first:mt-1 last:mb-1 pointer-coarse:py-2.5",
    "in-data-[side=none]:min-h-(--anchor-height) in-data-[side=none]:min-w-(--anchor-width) in-data-[side=none]:px-3 in-data-[side=none]:py-0 in-data-[side=none]:pointer-coarse:py-0 in-data-[side=none]:pointer-coarse:text-lg",
    "[[data-side=none]_[data-size=sm]_&]:px-2.5",
    "data-highlighted:bg-wash-hover",
    "[&_svg:not([class*='text-'])]:text-muted-foreground",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-sm",
    "data-disabled:pointer-events-none data-disabled:opacity-disabled",
].join(" ");

export const SELECT_GROUP_LABEL =
    "bg-(--popup-surface,var(--colors-background-alt)) px-3.5 pt-2.5 pb-1.5 text-caption font-semibold text-muted-foreground";

export const SELECT_SEPARATOR = "mx-1 my-1 h-px min-h-px bg-border";

export const SELECT_LABEL =
    "text-label text-text select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-disabled peer-disabled:cursor-not-allowed peer-disabled:opacity-disabled";
