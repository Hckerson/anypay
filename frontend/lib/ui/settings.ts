import type { Transition, Variants } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { NDEKO_INSTANT } from "@/lib/ui/ndeko";

export const SETTINGS_SWAP: Transition = { duration: MOTION_DURATION.fast, ease: MOTION_EASE.out };

const THUMB_TRAVEL: Transition = { duration: MOTION_DURATION.normal, ease: MOTION_EASE.out };

const ENTER: Transition = { duration: MOTION_DURATION.normal, ease: MOTION_EASE.out };

const LEAVE: Transition = { duration: MOTION_DURATION.fast, ease: MOTION_EASE.out };

const SWAP_VARIANTS: Variants = {
    enter: { opacity: 0, scale: 0.6, filter: "blur(2px)" },
    visible: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, scale: 0.6, filter: "blur(2px)" },
};

const BAR_VARIANTS: Variants = {
    enter: { opacity: 0, y: 12, scale: 0.98 },
    visible: { opacity: 1, y: 0, scale: 1, transition: ENTER },
    exit: { opacity: 0, y: 8, scale: 0.98, transition: LEAVE },
};

const PANEL_VARIANTS: Variants = { enter: { opacity: 0, y: 4 }, visible: { opacity: 1, y: 0, transition: ENTER } };

const DOT_VARIANTS: Variants = {
    enter: { opacity: 0, scale: 0.4 },
    visible: { opacity: 1, scale: 1, transition: ENTER },
    exit: { opacity: 0, scale: 0.4, transition: LEAVE },
};

const ERROR_VARIANTS: Variants = {
    enter: { height: 0, opacity: 0 },
    visible: { height: "auto", opacity: 1, transition: ENTER },
    exit: { height: 0, opacity: 0, transition: LEAVE },
};

const FADE_VARIANTS: Variants = {
    enter: { opacity: 0 },
    visible: { opacity: 1, transition: ENTER },
    exit: { opacity: 0, transition: LEAVE },
};

const SAMPLE_VARIANTS: Variants = { enter: { opacity: 0, y: 4 }, visible: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 } };

const SAMPLE_FADE: Variants = { enter: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

const pick = (variants: Variants) => (shouldReduceMotion: boolean | null) => (shouldReduceMotion ? FADE_VARIANTS : variants);

export const swapVariantsOf = pick(SWAP_VARIANTS);

export const barVariantsOf = pick(BAR_VARIANTS);

export const panelVariantsOf = pick(PANEL_VARIANTS);

export const dotVariantsOf = pick(DOT_VARIANTS);

export const errorVariantsOf = pick(ERROR_VARIANTS);

export const sampleVariantsOf = (shouldReduceMotion: boolean | null) => (shouldReduceMotion ? SAMPLE_FADE : SAMPLE_VARIANTS);

export const thumbTravelOf = (shouldReduceMotion: boolean | null): Transition => (shouldReduceMotion ? NDEKO_INSTANT : THUMB_TRAVEL);

export const SETTINGS_FRAME = "flex flex-1 w-full flex-col bg-background text-foreground";

export const SETTINGS_COLUMN = "mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 md:gap-8 md:px-6 md:py-10";

export const SETTINGS_TITLE_CLASS = "text-h2 text-balance";

export const SETTINGS_LINE = "text-sm text-pretty text-muted-foreground";

export const SETTINGS_SURFACE = "rounded-card bg-card shadow-ndeko-card hairline-ring ring-border dark:bg-foreground/3 hairline-divide-y divide-border";

export const SETTINGS_HEADING = "font-body text-base font-medium [font-variation-settings:normal]";

export const SETTINGS_ROW = "flex min-h-14 flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6";

export const SETTINGS_ROW_LABEL = "text-sm font-medium";

export const SETTINGS_ROW_LINE = "text-caption text-muted-foreground";

export const SETTINGS_CONTROL_WIDTH = "w-full sm:w-64";

export const SETTINGS_TABS = "flex flex-col gap-6 md:grid md:grid-cols-[11rem_minmax(0,42rem)] md:items-start md:gap-10";

export const SETTINGS_TAB_LIST = "no-scrollbar relative -mx-4 flex gap-1 overflow-x-auto px-4 md:sticky md:top-10 md:mx-0 md:flex-col md:overflow-visible md:px-0";

export const SETTINGS_TAB = [
    "relative z-10 flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-ndeko-md px-2.5 text-left text-sm font-medium whitespace-nowrap text-muted-foreground outline-none",
    "transition-colors duration-(--durations-fast) hover:text-foreground data-active:text-foreground focus-visible:ring-3 focus-visible:ring-ring",
    "pointer-coarse:h-touch-min [&_svg]:size-4 [&_svg]:shrink-0",
].join(" ");

export const SETTINGS_TAB_INDICATOR =
    "pointer-events-none absolute top-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-ndeko-md bg-foreground/6 transition-[translate,width,height] duration-(--durations-normal) ease-(--timing-functions-in-out)";

export const SETTINGS_PANEL = "rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring";

export const SETTINGS_DOT = "ml-auto size-1.5 shrink-0 rounded-full bg-primary";

export const SETTINGS_ERROR = "overflow-hidden text-caption text-error sm:max-w-64 sm:text-right";

export const UNSAVED_BAR_DOCK = "pointer-events-none sticky bottom-0 z-20 flex justify-center px-4 pb-4";

export const UNSAVED_BAR = "pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-full bg-popover py-1.5 pr-1.5 pl-4 text-popover-foreground shadow-popover";

export const UNSAVED_BAR_TEXT = "min-w-0 flex-1 truncate text-sm figure";

export const SEGMENTED = "inline-flex w-fit items-center gap-0.5 rounded-lg bg-foreground/5 p-0.5 data-disabled:opacity-disabled";

export const SEGMENTED_ITEM = [
    "relative inline-flex h-7 cursor-pointer items-center justify-center rounded-ndeko-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none",
    "transition-colors duration-(--durations-fast) hover:text-foreground data-checked:text-foreground focus-visible:ring-3 focus-visible:ring-ring data-disabled:cursor-not-allowed",
    "pointer-coarse:h-touch-min",
].join(" ");

export const SEGMENTED_THUMB = "absolute inset-0 rounded-ndeko-md bg-card shadow-ndeko-tab hairline-ring ring-foreground/10 dark:bg-foreground/9";

export const BIO_ROW = "flex flex-col gap-2 px-4 py-3";

export const SETTINGS_ACTIONS = "flex flex-wrap items-center justify-end gap-3";

export const SETTINGS_EMPTY = "flex flex-col items-center px-6 py-12 text-center";

export const SETTINGS_EMPTY_ICON = "ndeko-keycap flex size-9 items-center justify-center rounded-lg text-muted-foreground";
