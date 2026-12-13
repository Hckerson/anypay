export const QR_SHARE_ROOT = "grid w-full max-w-sm justify-items-center gap-3 text-base";

export const QR_SHARE_BOX = "rounded-lg border border-border bg-qr-paper p-1 text-qr-ink shadow-xs";

export const QR_SHARE_READBACK = "m-0 rounded-md border border-border bg-muted/40 px-3 py-2 font-mono text-caption leading-relaxed break-all";

export const QR_SHARE_HIDDEN = "rounded-sm bg-error-fill/20 px-0.5 text-error";

export const QR_SHARE_ISSUE_TONE = {
    danger: "text-error",
    warning: "text-warning",
} as const;

export const QR_SHARE_FIX_TONE = {
    warning: "border-warning-fill/40 text-warning hover:bg-warning-fill/10",
    danger: "border-error-fill/40 text-error hover:bg-error-fill/10",
} as const;

export const QR_SHARE_FIX = [
    "inline-flex h-6 cursor-pointer items-center rounded-md border px-2 font-medium whitespace-nowrap",
    "transition-colors duration-(--durations-fast) ease-(--timing-functions-smooth) outline-none focus-visible:ring-3 focus-visible:ring-focus/50",
].join(" ");
