export type NdekoTabsListVariant = "underline" | "segmented";

export const NDEKO_TABS = "flex flex-col gap-3 data-[orientation=vertical]:flex-row";

export const NDEKO_TABS_LIST: Record<NdekoTabsListVariant, string> = {
    underline: "relative flex items-center gap-5 hairline-b border-border",
    segmented: "relative inline-flex w-fit items-center gap-0.5 rounded-lg bg-foreground/5 p-0.5",
};

export const NDEKO_TABS_INDICATOR: Record<NdekoTabsListVariant, string> = {
    underline:
        "pointer-events-none absolute bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) rounded-full bg-primary transition-[translate,width] duration-(--durations-slow) ease-(--timing-functions-out)",
    segmented:
        "pointer-events-none absolute left-0 top-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-ndeko-md bg-card shadow-ndeko-tab hairline-ring ring-foreground/10 transition-[translate,width,height] duration-(--durations-normal) ease-(--timing-functions-out) dark:bg-foreground/9 dark:ring-foreground/15",
};

export const NDEKO_TAB = [
    "relative z-10 inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-sm font-medium text-muted-foreground outline-none",
    "transition-colors duration-(--durations-fast) hover:text-foreground data-active:text-foreground",
    "focus-visible:ring-3 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-disabled",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "group-data-[variant=underline]/tabs-list:h-9 group-data-[variant=underline]/tabs-list:rounded-md group-data-[variant=underline]/tabs-list:px-0.5",
    "group-data-[variant=segmented]/tabs-list:h-7 group-data-[variant=segmented]/tabs-list:rounded-ndeko-md group-data-[variant=segmented]/tabs-list:px-3",
    "group-data-[variant=underline]/tabs-list:pointer-coarse:h-touch-min group-data-[variant=segmented]/tabs-list:pointer-coarse:h-touch-min",
].join(" ");

export const NDEKO_TABS_PANEL = "flex-1 rounded-ndeko-md outline-none focus-visible:ring-3 focus-visible:ring-ring";
