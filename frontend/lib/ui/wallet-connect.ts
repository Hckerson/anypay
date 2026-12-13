import type { MotionProps, Transition, Variants } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { NDEKO_SPRING } from "@/lib/ui/ndeko";
import { CONNECT_STATE, type ConnectState } from "@/lib/wallet/connect-copy";

export const WALLET_CARD_TRANSITION: Transition = { duration: MOTION_DURATION.normal, ease: MOTION_EASE.out };

export const WALLET_CARD_EXIT: Transition = { duration: MOTION_DURATION.fast, ease: MOTION_EASE.out };

export const WALLET_CARD_LAYOUT: Transition = NDEKO_SPRING;

export const WALLET_SWAP_TRANSITION: Transition = { duration: MOTION_DURATION.fast, ease: MOTION_EASE.out };

const SWAP_VARIANTS: Variants = {
    enter: { opacity: 0, scale: 0.6, filter: "blur(2px)" },
    visible: { opacity: 1, scale: 1, filter: "blur(0px)" },
    exit: { opacity: 0, scale: 0.6, filter: "blur(2px)" },
};

const FADE_VARIANTS: Variants = { enter: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };

type PresenceProps = Pick<MotionProps, "initial" | "animate" | "exit" | "transition">;

const HEIGHT_PRESENCE: PresenceProps = {
    initial: { height: 0, opacity: 0 },
    animate: { height: "auto", opacity: 1 },
    exit: { height: 0, opacity: 0, transition: WALLET_CARD_EXIT },
    transition: WALLET_CARD_TRANSITION,
};

const FADE_PRESENCE: PresenceProps = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0, transition: WALLET_CARD_EXIT },
    transition: WALLET_CARD_TRANSITION,
};

export const swapVariantsOf = (shouldReduceMotion: boolean | null) => (shouldReduceMotion ? FADE_VARIANTS : SWAP_VARIANTS);

export const heightPresenceOf = (shouldReduceMotion: boolean | null) => (shouldReduceMotion ? FADE_PRESENCE : HEIGHT_PRESENCE);

const CONNECTED_LOOK = "bg-success/10 text-success ring-success/25 shadow-none dark:bg-success/15 data-disabled:opacity-100 disabled:opacity-100";

const BUSY_LOOK = "data-disabled:opacity-100 disabled:opacity-100";

export const connectLookOf = (state: ConnectState) => {
    if (state === CONNECT_STATE.connected) return CONNECTED_LOOK;
    if (state === CONNECT_STATE.connecting) return BUSY_LOOK;
    return undefined;
};

export const WALLET_CARD_SURFACE = "rounded-card bg-card shadow-ndeko-card hairline-ring ring-border dark:bg-foreground/3";

export const WALLET_KEYCAP = "ndeko-keycap flex size-9 shrink-0 items-center justify-center rounded-lg";

export const WALLET_LOGO_SIZE = 18;

export const WALLET_LOGO = "size-4.5";

export const WALLET_DIALOG = "sm:max-w-5xl";

export const WALLET_DIALOG_HEADER = "flex-row flex-wrap items-end justify-between gap-x-6 gap-y-2";

export const WALLET_DIALOG_PANEL = "flex flex-col gap-5 pt-5 text-foreground";

export const WALLET_HEADING = "flex max-w-xl flex-col gap-1";

export const WALLET_TITLE = "font-body text-h4 font-semibold text-balance";

export const WALLET_COUNTER = "text-sm text-muted-foreground";

export const WALLET_CONTROLS = "flex flex-col gap-3 lg:flex-row lg:items-center";

export const WALLET_TABS_SCROLL = "-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0";

export const WALLET_TAB_COUNT = "inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground/6 px-1 text-caption text-muted-foreground";

export const WALLET_SEARCH = "relative min-w-0 lg:ms-auto lg:w-64";

export const WALLET_SEARCH_ICON = "pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground";

export const WALLET_SEARCH_INPUT = "ps-8 pe-9 pointer-coarse:pe-11";

export const WALLET_SEARCH_CLEAR = [
    "absolute end-1.5 top-1/2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-ndeko-md text-muted-foreground outline-none",
    "hover:bg-foreground/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring",
    "pointer-coarse:end-0 pointer-coarse:size-touch-min",
].join(" ");

export const WALLET_GRID = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

export const WALLET_EMPTY = "flex flex-col items-center px-6 py-12 text-center";

export const WALLET_EMPTY_ICON = "ndeko-keycap flex size-9 items-center justify-center rounded-lg text-muted-foreground";

export const WALLET_EMPTY_TITLE = "mt-4 text-base font-medium text-foreground";

export const WALLET_EMPTY_HINT = "mt-1 max-w-sm text-sm text-balance text-muted-foreground";

export const WALLET_EMPTY_ACTIONS = "mt-4 flex flex-wrap items-center justify-center gap-2";

export const WALLET_CARD = "flex h-full flex-col p-4";

export const WALLET_CARD_DESCRIPTION = "mt-3 text-sm text-pretty text-muted-foreground";

export const WALLET_CARD_ERROR = "overflow-hidden text-caption text-error";

export const WALLET_CARD_ACTIONS = "mt-auto flex items-center gap-1.5 pt-4";

export const WALLET_ADDRESS = "addr text-caption text-muted-foreground";
