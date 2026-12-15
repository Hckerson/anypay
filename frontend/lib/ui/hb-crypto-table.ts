export const HB_TABLE = "w-full border-collapse text-sm";

export const HB_TH =
    "px-2.5 pb-2 text-end text-caption font-medium whitespace-nowrap text-text-muted first:ps-0 first:text-start last:pe-0 aria-[sort]:text-foreground";

export const HB_TH_START = "text-start";

export const HB_SORT_BTN =
    "inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-inherit hover:text-foreground pointer-coarse:min-h-touch-min";

export const HB_SORT_ICON = "size-2.75";

export const HB_TR =
    "cursor-pointer transition-colors duration-(--durations-hover) ease-(--timing-functions-hover) hover:bg-wash-hover data-[on=true]:bg-primary/7 data-[on=true]:[&>td:first-child]:shadow-(--shadows-hb-crypto-row-on)";

export const HB_TD = "border-t border-border px-2.5 py-2 text-end whitespace-nowrap first:ps-0 first:text-start last:pe-0";

export const HB_ASSET =
    "flex cursor-pointer items-center gap-2.5 border-0 bg-transparent py-0 ps-2 pe-0 text-start pointer-coarse:min-h-touch-min";

export const HB_ASSET_NAME = "block max-w-40 truncate text-sm font-semibold @max-[480px]/hb:hidden";

export const HB_ASSET_SYMBOL_XS = "hidden text-sm font-semibold @max-[480px]/hb:block";

export const HB_ASSET_SYMBOL = "block text-caption text-text-muted @max-[480px]/hb:hidden";

export const HB_UNIT = "text-text-muted";

export const HB_ALLOC = "inline-flex items-center gap-2";

export const HB_ALLOC_TRACK =
    "relative block h-1.25 w-16 overflow-hidden rounded-full bg-foreground/7 after:absolute after:inset-y-0 after:start-0 after:w-(--w) after:origin-left after:animate-hb-crypto-bar after:rounded-[inherit] after:bg-(--c) after:content-[''] after:[animation-delay:inherit]";

export const HB_SPARK = "inline-block h-5.5 w-18 align-middle";

export const HB_SPARK_PATH = "fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [vector-effect:non-scaling-stroke]";

export const HB_DETAIL_CELL = "border-t border-border bg-primary/4 px-0 py-3";

export const HB_DETAIL = "grid gap-3 ps-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]";

export const HB_DETAIL_FACTS = "m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm";

export const HB_DETAIL_TERM = "text-muted-foreground";

export const HB_DETAIL_VALUE = "m-0 min-w-0 truncate text-end";

export const HB_SAFETY_CELL = "inline-flex flex-wrap items-center gap-x-1.5 text-caption whitespace-normal";

export const HB_SAFETY_ACTION = "font-medium text-primary underline-offset-4 hover:underline pointer-coarse:min-h-touch-min @max-[480px]/hb:hidden";

export const HB_EXCLUDED = "mt-4 flex flex-col gap-2";

export const HB_ATTRIBUTION = "mt-4 flex justify-end";

export const HB_CHART_FOOT = "mt-4 flex flex-wrap items-center justify-between gap-3";

export const HB_EXCLUDED_LIST = "m-0 flex list-none flex-col gap-2 p-0";
