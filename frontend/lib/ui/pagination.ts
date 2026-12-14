import { cn } from "@/lib/utils/cn";

export type PaginationSize = "sm" | "md" | "lg";

export const PAGINATION_SIZE: Record<PaginationSize, string> = {
    sm: "[--pag-h:var(--sizes-control-sm)] text-caption",
    md: "[--pag-h:var(--sizes-control-md)] text-sm",
    lg: "[--pag-h:var(--sizes-control-lg)] text-base",
};

export const PAGINATION_ROOT = "group/pag flex w-full items-center justify-center text-text pointer-coarse:[--pag-h:var(--sizes-touch-min)]";

export const PAGINATION_ROW = "flex max-w-full items-center gap-1";

export const PAGINATION_LIST = "group/list relative flex min-w-0 items-center gap-0.5";

export const PAGINATION_INDICATOR = cn(
    "pointer-events-none absolute top-0 left-0 h-(--pag-h) w-(--pag-w,0px) translate-x-(--pag-x,0px) rounded-[calc(var(--pag-h)*0.3)] bg-primary opacity-0 shadow-(--shadows-hb-pagination)",
    "group-data-[ready=true]/list:opacity-100",
    "motion-safe:group-data-[anim=true]/list:transition-[translate,width] motion-safe:group-data-[anim=true]/list:duration-(--durations-slow) motion-safe:group-data-[anim=true]/list:ease-(--timing-functions-hb-pagination)",
);

export const PAGINATION_BUTTON = cn(
    "relative z-1 inline-flex h-(--pag-h) min-w-(--pag-h) flex-none cursor-pointer items-center justify-center rounded-[calc(var(--pag-h)*0.3)] bg-transparent px-[calc(var(--pag-h)*0.28)] leading-none font-medium text-text-muted tabular-nums select-none [-webkit-tap-highlight-color:transparent]",
    "transition-[color,background-color,opacity] duration-(--durations-normal) ease-(--timing-functions-out) motion-reduce:transition-none",
    "hover:bg-wash-hover hover:text-text",
    "aria-[current=page]:bg-transparent aria-[current=page]:font-semibold aria-[current=page]:text-text-inverse aria-[current=page]:hover:bg-transparent aria-[current=page]:hover:text-text-inverse",
    "group-not-data-[ready=true]/list:aria-[current=page]:bg-primary",
);

export const PAGINATION_NAV = cn(
    "border border-border bg-background-alt text-text hover:border-border-dark hover:bg-background-muted",
    "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-35",
    "[&_svg]:size-3.5 [&_svg]:flex-none",
);

export const PAGINATION_GAP =
    "inline-flex h-(--pag-h) min-w-[calc(var(--pag-h)*0.8)] items-center justify-center tracking-(--letter-spacings-hb-gap) text-text-muted select-none";

export const PAGINATION_COMPACT = "flex items-center gap-2 text-text-muted";

export const PAGINATION_SELECT_WRAP =
    "relative inline-flex items-center [&_svg]:pointer-events-none [&_svg]:absolute [&_svg]:right-2.25 [&_svg]:size-3.5 [&_svg]:flex-none [&_svg]:text-text-muted";

export const PAGINATION_SELECT = cn(
    "m-0 h-(--pag-h) cursor-pointer appearance-none rounded-[calc(var(--pag-h)*0.3)] border border-border bg-background-alt ps-3 pe-7 font-semibold text-text tabular-nums",
    "transition-[border-color,background-color] duration-(--durations-normal) ease-(--timing-functions-out) motion-reduce:transition-none",
    "hover:border-border-dark hover:bg-background-muted",
);

export const PAGINATION_TOTAL = "whitespace-nowrap";

export const PAGINATION_ICON_PATHS = {
    left: "M10 3.5 5.5 8 10 12.5",
    right: "m6 3.5 4.5 4.5L6 12.5",
    down: "m4 6.25 4 4 4-4",
} as const;
