import type { Transition, Variants } from "motion/react";
import { MOTION_DURATION } from "@/lib/constants";
import { KARAUI_EASE_OUT } from "@/lib/ui/karaui";

export const KARAUI_MORPH: Transition = { type: "spring", duration: 0.5, bounce: 0.22 };

export const KARAUI_GLIDE: Transition = { type: "spring", duration: 0.5, bounce: 0 };

export const KARAUI_INSTANT: Transition = { duration: 0 };

export const KARAUI_LIST: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.035, delayChildren: 0.12 } },
};

export const KARAUI_ITEM: Variants = {
    hidden: { opacity: 0, y: -6, filter: "blur(3px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export const KARAUI_INPUT_FADE: Transition = { duration: MOTION_DURATION.fast, delay: 0.12, ease: KARAUI_EASE_OUT };

export const KARAUI_DELTA_FADE: Transition = { duration: MOTION_DURATION.normal, ease: KARAUI_EASE_OUT };

export const KARAUI_ARM_MS = { search: 260, account: 280 } as const;

export const KARAUI_TAP_SCALE = 0.94;

export const KW_CARD = "relative w-full max-w-xs overflow-hidden rounded-card border border-border bg-card p-6";

export const KW_HEAD = "relative flex items-center justify-between gap-2";

export const KW_HEAD_ICONS = "flex shrink-0 items-center gap-1";

export const KW_ACCOUNT_HEAD = "flex items-center gap-2 px-2 py-1.5 text-start";

export const KW_TRIGGER = "absolute top-0 -start-2 z-20 max-w-full rounded-2xl transition-colors hover:bg-muted/60 pointer-coarse:min-h-touch-min";

export const KW_PANEL = "absolute top-0 -end-2 -start-2 z-30 overflow-hidden rounded-2xl border border-border bg-background backdrop-blur-md";

export const KW_SEARCH_PANEL = "absolute top-0 -end-2 -start-2 z-40 overflow-hidden rounded-2xl border border-border bg-background backdrop-blur-md";

export const KW_ICON_BTN =
    "inline-flex size-8 items-center justify-center rounded-cubby-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground pointer-coarse:size-touch-min";

export const KW_LIST = "max-h-64 overflow-y-auto p-1.5";

export const KW_SEARCH_LIST = "max-h-56 overflow-y-auto p-1.5";

export const KW_OPTION_ROW = "flex items-center rounded-xl pe-1 text-sm transition-colors";

export const KW_OPTION_ROW_STATE = {
    selected: "bg-muted text-foreground",
    idle: "text-muted-foreground",
    armed: "hover:bg-muted hover:text-foreground",
} as const;

export const KW_OPTION = "flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-2 text-start pointer-coarse:min-h-touch-min";

export const KW_RECENT =
    "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-sm text-muted-foreground transition-colors pointer-coarse:min-h-touch-min";

export const KW_INPUT_ROW = "flex h-9 items-center gap-2 px-3";

export const KW_INPUT = "min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground";

export const KW_PASTE = "shrink-0 rounded-md px-1.5 text-caption font-medium text-muted-foreground hover:text-foreground pointer-coarse:min-h-touch-min";

export const KW_RULE = "h-px bg-border/40";

export const KW_ERROR = "px-3 py-2 text-caption text-error";

export const KW_EMPTY = "flex flex-col items-center gap-1 px-4 py-8 text-center";

export const KW_AVATAR = "grid size-7 shrink-0 place-items-center rounded-full border text-micro font-semibold tracking-normal";

export const KW_BALANCE_LABEL = "text-caption text-muted-foreground";

export const KW_EYE = "text-muted-foreground transition-colors hover:text-foreground pointer-coarse:min-h-touch-min pointer-coarse:min-w-touch-min";

export const KW_BALANCE = "text-h2 font-semibold text-foreground tabular-nums";

export const KW_DELTA_SLOT = "mt-2 flex h-7 items-center justify-center";

export const KW_DELTA = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold tabular-nums";

export const KW_DELTA_TONE = {
    up: "bg-success-light text-success",
    down: "bg-error-light text-error",
} as const;

export const KW_MASK_DOTS = "translate-y-0.75 text-sm leading-none font-semibold tracking-stamp text-muted-foreground";

export const KW_ACTIONS = "flex items-start justify-between gap-2";

export const KW_ACTION = "flex flex-1 flex-col items-center gap-2 disabled:opacity-disabled";

export const KW_ACTION_ICON = "flex size-12 items-center justify-center rounded-full bg-muted text-foreground";

export const KW_ACTION_LABEL = "text-caption font-medium text-muted-foreground";

export const KW_SAMPLE = "mt-6 flex flex-col items-center gap-1 text-center text-caption text-muted-foreground";

export const KW_SAMPLE_BTN = "font-medium text-primary underline-offset-4 hover:underline pointer-coarse:min-h-touch-min";

export const KW_BELL =
    "relative inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary/5 hover:text-foreground pointer-coarse:size-touch-min";

export const KW_PING = "absolute top-1.5 end-1.5 flex size-2";

export const KW_PING_RING = "absolute inline-flex size-full animate-status-ping rounded-full bg-primary opacity-60";

export const KW_PING_DOT = "relative inline-flex size-2 rounded-full bg-primary";
