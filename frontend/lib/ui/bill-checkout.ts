import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import type { BillBoxTone } from "@/lib/types/bill-checkout";

export const BILL_COLLAPSE_SPRING = { type: "spring", stiffness: 340, damping: 32, mass: 0.8 } as const;

export const BILL_STATUS_SWAP = { duration: MOTION_DURATION.normal, ease: MOTION_EASE.out } as const;

export const BILL_REDUCED = { duration: MOTION_DURATION.fast, ease: MOTION_EASE.out } as const;

export const BILL_STACK = "flex w-full flex-col gap-5";

export const BILL_LIST = "flex flex-col gap-2.5";

export const BILL_CARD = "rounded-card border border-border bg-background-alt text-text";

export const BILL_ROW = "flex items-center justify-between gap-3 px-3.5 py-3";

export const BILL_BOX =
    "flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors [&_svg]:size-4";

export const BILL_BOX_TONE: Record<BillBoxTone, string> = {
    due: "border-border bg-muted text-text",
    paid: "border-transparent bg-success text-text-inverse",
    attention: "border-transparent bg-warning text-text-inverse",
    alert: "border-transparent bg-error text-text-inverse",
};

export const BILL_TITLE = "truncate text-base font-semibold";

export const BILL_STATUS_WORD = "shrink-0 text-caption font-medium";

export const BILL_STATUS_INK: Record<BillBoxTone, string> = {
    due: "text-text-muted",
    paid: "text-success",
    attention: "text-warning",
    alert: "text-error",
};

export const BILL_SUBTITLE = "truncate text-caption text-text-muted";

export const BILL_SUBTITLE_WRAP = "text-caption text-pretty text-text-muted wrap-anywhere";

export const BILL_VALUE = "figure shrink-0 text-base font-semibold";

export const METHOD_GROUP_HEADING = "mb-2.5 px-0.5 text-caption font-medium text-text-muted";

export const METHOD_CARD = [
    "overflow-hidden rounded-card border bg-background-alt text-text transition-colors",
    "outline-0 outline-offset-2 outline-focus outline-solid has-focus-visible:outline-2",
].join(" ");

export const METHOD_CARD_STATE = {
    selected: "border-border",
    rest: "border-border hover:border-border-dark hover:bg-muted/20",
    static: "border-border",
} as const;

export const METHOD_TRIGGER =
    "flex w-full cursor-pointer items-center gap-3 p-3.5 text-start outline-none select-none data-disabled:cursor-not-allowed";

export const METHOD_ICON_SIZES = "40px";

export const METHOD_ICON =
    "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-text [&_svg]:size-4.5";

export const METHOD_NAME = "truncate text-base font-semibold";

export const METHOD_META = "mt-0.5 flex flex-wrap items-center gap-1.5 text-caption text-text-muted";

export const METHOD_FLASH = "size-3 fill-primary text-primary";

export const DETAIL_WRAP = "px-3.5 pt-0.5 pb-3.5";

export const DETAIL_PANEL = "space-y-2.5 rounded-lg border border-border bg-muted/55 px-3.5 py-3";

export const DETAIL_ROW = "flex items-center justify-between gap-4 text-caption";

export const DETAIL_LABEL = "text-text-muted";

export const DETAIL_VALUE = "figure text-end text-text";

export const DETAIL_ACTIONS = "mt-3 grid grid-cols-2 gap-2.5";

export const DETAIL_BUTTON = "text-base font-medium shadow-none";

export const SAFETY_INK = {
    success: "text-success",
    warning: "text-warning",
    error: "text-error",
    neutral: "text-text-muted",
} as const;
