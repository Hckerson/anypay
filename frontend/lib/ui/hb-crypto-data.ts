const NARROW = "@max-[760px]/hb";
const TINY = "@max-[480px]/hb";

export const HB_BAL = `grid grid-cols-[minmax(0,1fr)_auto] gap-4.5 ${NARROW}:grid-cols-[minmax(0,1fr)]`;

export const HB_EYEBROW = "flex items-center gap-2 text-caption text-muted-foreground";

export const HB_BIG = `mt-2 mb-1.5 text-h1 leading-none font-semibold tracking-(--letter-spacings-hb-crypto-big) whitespace-nowrap ${TINY}:text-h2`;

export const HB_BIG_CENTS = "text-h2 tracking-heading text-muted-foreground";

export const HB_BAL_ROW = "flex flex-wrap items-center gap-2 text-sm text-muted-foreground";

export const HB_STATS = `mt-4.5 grid grid-cols-3 gap-px overflow-hidden rounded-cubby-lg border border-foreground/6 bg-foreground/6 ${TINY}:grid-cols-[minmax(0,1fr)]`;

export const HB_STAT = "min-w-0 bg-card px-3 py-2.5";

export const HB_STAT_LABEL = "block text-caption text-muted-foreground";

export const HB_STAT_VALUE = "mt-0.75 block truncate text-base font-semibold";

export const HB_ACTS = `flex flex-col gap-2 ${NARROW}:flex-row ${NARROW}:flex-wrap`;

export const HB_ACT =
    "flex h-8.5 items-center gap-2 rounded-lg border border-foreground/8 bg-foreground/3 ps-2.5 pe-3.5 text-sm font-medium text-text-secondary transition-[border-color,background-color] duration-(--durations-fast) hover:border-foreground/18 hover:bg-foreground/6 pointer-coarse:min-h-touch-min";

export const HB_ACT_ICON = "size-3.75 text-primary";

export const HB_BSPARK = "-mx-4.5 -mb-4.5 mt-4 block h-21 w-[calc(100%+var(--spacing)*9)] text-primary animate-hb-crypto-wipe [animation-delay:var(--durations-normal)]";

export const HB_DONUT = "relative mx-auto mt-1 mb-3.5 size-39";

export const HB_DONUT_SEG =
    "cursor-pointer fill-none stroke-[4.2] transition-[opacity,stroke-width] duration-(--durations-normal) animate-hb-crypto-arc data-[hot=true]:stroke-[5.4] data-[dim=true]:opacity-(--opacities-hb-crypto-dim)";

export const HB_DONUT_CENTER = "pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center";

export const HB_DONUT_VALUE = "text-h4 font-semibold tracking-heading";

export const HB_DONUT_LABEL = "text-micro font-normal tracking-normal text-muted-foreground";

export const HB_LEGEND = "m-0 grid list-none grid-cols-2 gap-x-2.5 gap-y-0.5 p-0";

export const HB_LEGEND_BTN =
    "grid w-full cursor-pointer grid-cols-[--spacing(2)_minmax(0,1fr)_auto] items-center gap-1.75 rounded-md px-1.5 py-1.25 text-start text-caption text-text-secondary hover:bg-foreground/5 hover:text-foreground aria-pressed:bg-foreground/5 aria-pressed:text-foreground pointer-coarse:min-h-touch-min";

export const HB_SWATCH = "size-2 rounded-full";

export const HB_SEG = "inline-flex rounded-full border border-foreground/7 bg-background/35 p-0.75";

export const HB_SEG_BTN =
    "h-6.5 cursor-pointer rounded-full px-2.75 text-caption font-semibold text-muted-foreground transition-[background-color,color] duration-(--durations-fast) hover:text-foreground aria-pressed:bg-foreground/10 aria-pressed:text-foreground pointer-coarse:min-h-touch-min";

export const HB_PAIR = "flex min-w-0 items-center gap-2.5";

export const HB_COIN = "relative grid size-7.5 flex-none place-items-center overflow-hidden rounded-full bg-(image:--gradients-hb-crypto-coin) text-micro font-bold tracking-normal text-foreground shadow-(--shadows-hb-crypto-coin)";

export const HB_PAIR_PRICE = "flex flex-wrap items-baseline gap-x-2.5 gap-y-1";

export const HB_PAIR_VALUE = "text-h4 font-semibold";

export const HB_CHART = `grid grid-cols-[minmax(0,1fr)_--spacing(16)] grid-rows-[var(--sizes-hb-crypto-plot)_auto] ${TINY}:grid-cols-[minmax(0,1fr)_--spacing(13)] ${TINY}:grid-rows-[var(--sizes-hb-crypto-plot-sm)_auto]`;

export const HB_PLOT = "relative cursor-crosshair touch-pan-y";

export const HB_PLOT_SVG = "absolute inset-0 size-full overflow-visible";

export const HB_GRID_LINE = "stroke-foreground/5 [vector-effect:non-scaling-stroke]";

export const HB_CANDLE = "origin-center [transform-box:fill-box] animate-hb-crypto-grow data-[hot=true]:brightness-(--brightness-hb-crypto-hot)";

export const HB_CANDLE_TONE = {
    up: "fill-success stroke-success",
    down: "fill-error stroke-error",
} as const;

export const HB_VOLUME = "origin-bottom [transform-box:fill-box] animate-hb-crypto-grow";

export const HB_VOLUME_TONE = {
    up: "fill-success/22",
    down: "fill-error/22",
} as const;

export const HB_LAST = "stroke-primary [stroke-dasharray:3_3] [vector-effect:non-scaling-stroke]";

export const HB_YAX = "relative";

export const HB_YAX_LABEL = "absolute start-2.5 -translate-y-1/2 text-micro font-normal tracking-normal text-muted-foreground";

export const HB_YTAG = "absolute start-1.5 -translate-y-1/2 rounded-sm bg-primary px-1.5 py-0.5 text-micro font-semibold tracking-normal text-primary-foreground";

export const HB_XAX = "flex justify-between pt-2 text-micro font-normal tracking-normal text-muted-foreground";

export const HB_CROSS = "pointer-events-none absolute inset-y-0 w-px bg-foreground/22";

export const HB_TIP =
    "pointer-events-none absolute top-1.5 z-3 grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 rounded-lg border border-foreground/10 bg-popover/95 px-2.5 py-2 text-caption whitespace-nowrap shadow-(--shadows-hb-crypto-tip) backdrop-blur-sm";

export const HB_TIP_DATE = "col-span-full mb-0.75 text-muted-foreground";

export const HB_FEED = "m-0 flex list-none flex-col p-0";

export const HB_FEED_ITEM =
    "grid grid-cols-[--spacing(8)_minmax(0,1fr)_auto] items-center gap-2.5 border-t border-foreground/5 py-2.25 animate-hb-crypto-rise first:border-t-0 first:pt-0";

export const HB_FEED_ICON = "grid size-8 place-items-center rounded-lg";

export const HB_FEED_TONE = {
    buy: "bg-success/12 text-success",
    sell: "bg-error/12 text-error",
    swap: "bg-foreground/5 text-text-secondary",
    recv: "bg-foreground/5 text-text-secondary",
    other: "bg-foreground/5 text-text-secondary",
} as const;

export const HB_FEED_TITLE = "block truncate text-sm font-medium";

export const HB_FEED_SUB = "text-caption text-muted-foreground";

export const HB_FEED_VALUE = "text-end text-sm";

export const HB_FEED_META = "block text-micro font-normal tracking-normal text-muted-foreground";
