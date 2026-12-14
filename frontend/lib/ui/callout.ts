import type { CalloutTone } from "@/lib/types";

export const CALLOUT_SURFACE =
    "grid items-start gap-x-3 rounded-card bg-background-alt p-4 shadow-callout in-data-[material=flat]:shadow-none";

export const CALLOUT_COLS = {
    action: "grid-cols-[auto_minmax(0,1fr)_auto_auto] @max-[28rem]:grid-cols-[auto_minmax(0,1fr)_auto]",
    plain: "grid-cols-[auto_minmax(0,1fr)_auto]",
} as const;

export const CALLOUT_CLOSE_AT = {
    action: "col-start-4 @max-[28rem]:col-start-3",
    plain: "col-start-3",
} as const;

export const CALLOUT_ICON = "flex h-[1lh] items-center text-base [&>svg]:size-4 [&>svg]:shrink-0";

export const CALLOUT_COLOR: Record<CalloutTone, string> = {
    neutral: "text-text-secondary",
    success: "text-success",
    warning: "text-warning",
    danger: "text-error",
};

export const CALLOUT_ACTION = [
    "col-start-3 flex h-[1lh] items-center text-base",
    "@max-[28rem]:col-start-2 @max-[28rem]:row-start-2 @max-[28rem]:mt-3 @max-[28rem]:h-auto",
    "pointer-coarse:[&_button]:h-touch-min pointer-coarse:has-[>kbd]:hidden",
].join(" ");

export const CALLOUT_CLOSE = "-me-1 pointer-coarse:-me-2.5 pointer-coarse:size-touch-min";
