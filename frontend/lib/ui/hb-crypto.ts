export const HB_NUM = "font-mono tabular-nums tracking-(--letter-spacings-hb-crypto-num)";

export const HB_DIR = {
    up: "text-success",
    down: "text-error",
} as const;

export const HB_ROOT =
    "@container/hb relative w-full overflow-hidden rounded-card border border-border bg-background bg-(image:--gradients-hb-crypto) text-sm text-foreground antialiased";

export const HB_APP = `grid min-h-170 grid-cols-[var(--sizes-hb-crypto-rail)_minmax(0,1fr)] @max-[760px]/hb:min-h-0 @max-[760px]/hb:grid-cols-[minmax(0,1fr)]`;

export const HB_RAIL = `flex min-w-0 flex-col items-center gap-1.5 border-e border-foreground/6 bg-background/70 py-4 @max-[760px]/hb:flex-row @max-[760px]/hb:overflow-x-auto @max-[760px]/hb:border-e-0 @max-[760px]/hb:border-b @max-[760px]/hb:px-3.5 @max-[760px]/hb:py-2.5`;

export const HB_LOGO = `mb-3.5 grid size-9 shrink-0 place-items-center rounded-lg bg-(image:--gradients-hb-crypto-logo) text-primary-foreground shadow-(--shadows-hb-crypto-logo) @max-[760px]/hb:mb-0 @max-[760px]/hb:me-2`;

export const HB_RAIL_BTN = `relative grid size-10 shrink-0 place-items-center rounded-cubby-lg text-muted-foreground transition-colors duration-(--durations-fast) hover:bg-foreground/5 hover:text-foreground aria-[current=location]:bg-primary/14 aria-[current=location]:text-primary before:absolute before:hidden before:inset-y-2.5 before:-start-3.5 before:w-0.75 before:rounded-e-sm before:bg-primary aria-[current=location]:before:block @max-[760px]/hb:before:inset-x-2.5 @max-[760px]/hb:before:top-auto @max-[760px]/hb:before:-bottom-2.75 @max-[760px]/hb:before:start-2.5 @max-[760px]/hb:before:h-0.75 @max-[760px]/hb:before:w-auto @max-[760px]/hb:before:rounded-t-sm @max-[760px]/hb:before:rounded-b-none`;

export const HB_RAIL_FOOT = `mt-auto flex flex-col items-center gap-2.5 @max-[760px]/hb:ms-auto @max-[760px]/hb:mt-0 @max-[760px]/hb:flex-row`;

export const HB_RAIL_FOOT_BTN = "@max-[480px]/hb:hidden";

export const HB_AVATAR = "grid size-8 shrink-0 place-items-center rounded-full border text-micro font-semibold tracking-normal";

export const HB_MAIN = "flex min-w-0 flex-col";

export const HB_TOP = `flex items-center gap-3 px-6 pt-4.5 pb-3.5 @max-[760px]/hb:flex-wrap @max-[760px]/hb:p-4`;

export const HB_TITLE = "me-auto min-w-0";

export const HB_H = "m-0 text-h3 font-semibold tracking-heading";

export const HB_SUB = "mt-0.5 mb-0 truncate text-caption text-muted-foreground";

export const HB_SEARCH = `relative w-55 text-muted-foreground @max-[760px]/hb:hidden`;

export const HB_SEARCH_ICON = "pointer-events-none absolute top-1/2 start-2.75 size-3.75 -translate-y-1/2";

export const HB_SEARCH_INPUT =
    "h-9 w-full rounded-full border border-foreground/8 bg-foreground/3 ps-8.5 pe-3 text-sm text-foreground transition-[border-color,background-color] duration-(--durations-fast) placeholder:text-muted-foreground focus-visible:border-primary";

export const HB_ICON_BTN =
    "grid size-9 shrink-0 place-items-center rounded-full border border-foreground/8 bg-foreground/3 text-text-secondary transition-[background-color,color,border-color] duration-(--durations-fast) hover:border-foreground/16 hover:text-foreground aria-pressed:border-primary/50 aria-pressed:text-primary pointer-coarse:size-touch-min";

export const HB_CTA =
    "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary ps-3 pe-4 text-sm font-semibold text-primary-foreground shadow-(--shadows-hb-crypto-cta) transition-[filter,transform] duration-(--durations-fast) hover:brightness-(--brightness-hb-crypto-hover) active:translate-y-px pointer-coarse:min-h-touch-min";

export const HB_ICO = "size-4 shrink-0";

export const HB_TICK = `relative mx-6 flex overflow-hidden border-y border-foreground/6 mask-(--masks-hb-crypto-tick) @max-[760px]/hb:mx-4`;

export const HB_TICK_TRACK = "flex flex-none animate-hb-crypto-marquee group-hover/tick:[animation-play-state:paused] group-focus-within/tick:[animation-play-state:paused]";

export const HB_TICK_ITEM = "flex flex-none items-center gap-2.5 border-e border-foreground/5 px-5.5 py-2.5 text-caption whitespace-nowrap";

export const HB_CONTENT = `flex min-w-0 flex-col gap-4 px-6 pt-4.5 pb-6 @max-[760px]/hb:p-4`;

export const HB_ROW = "grid grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] gap-4 @max-[980px]/hb:grid-cols-[minmax(0,1fr)]";

export const HB_CARD =
    "relative min-w-0 scroll-mt-4 rounded-card border border-border bg-(image:--gradients-hb-crypto-card) p-4.5 shadow-(--shadows-hb-crypto-card) animate-hb-crypto-rise [animation-delay:calc(var(--d,0)*var(--durations-stagger))]";

export const HB_CARD_HEAD = "mb-3.5 flex flex-wrap items-center justify-between gap-2.5";

export const HB_CARD_TITLE = "m-0 text-sm font-semibold";

export const HB_CARD_SUB = "mt-0.5 mb-0 text-caption text-muted-foreground";

export const HB_HIDE = {
    md: "@max-[980px]/hb:hidden",
    sm: "@max-[760px]/hb:hidden",
    xs: "@max-[480px]/hb:hidden",
} as const;

export const HB_PILL = "inline-flex h-5.5 items-center gap-0.75 rounded-full px-2 text-caption font-semibold whitespace-nowrap";

export const HB_PILL_TONE = {
    up: "bg-success/12 text-success",
    down: "bg-error/12 text-error",
} as const;

export const HB_MASK = "tracking-(--letter-spacings-hb-crypto-mask)";

export const HB_ERROR = "flex flex-col items-start gap-2 py-4 text-sm text-muted-foreground";
