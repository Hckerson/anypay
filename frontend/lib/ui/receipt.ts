import type { StatusTone } from "@/lib/bill/constants";

export const RECEIPT_SHEET =
    "relative w-full max-w-2xl overflow-hidden rounded-card border border-border bg-card p-(--paddings-lg) text-text shadow-depth-2 md:p-(--paddings-xl) print:shadow-none print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:bg-print-paper print:p-0 print:text-print-ink";

export const RECEIPT_LABEL = "text-micro font-medium tracking-wide text-text-muted uppercase print:text-print-muted";

export const RECEIPT_MUTED = "text-xs text-text-secondary print:text-print-secondary";

export const RECEIPT_HEAD_ROW =
    "border-b border-border text-start text-micro tracking-wide text-muted-foreground uppercase print:border-print-rule print:text-print-muted";

export const RECEIPT_ROW = "border-b border-border motion-safe:animate-trx-in print:break-inside-avoid print:border-print-rule-light";

export const RECEIPT_CARD = "rounded-xl border border-border p-3 motion-safe:animate-trx-in";

export const RECEIPT_TOTAL_RULE = "mt-1 border-t border-border pt-1.5 print:border-print-rule";

export const RECEIPT_LINK = "addr rounded-xs underline-offset-2 hover:underline";

export const RECEIPT_STAMP_TONE: Record<StatusTone, string> = {
    success: "border-success/70 text-success",
    warning: "border-warning/70 text-warning",
    error: "border-error/70 text-error",
    info: "border-info/70 text-info",
    neutral: "border-text-muted/70 text-text-muted",
};

export const RECEIPT_STAMP_LAND_DELAY = 0.55;

export const RECEIPT_STAMP_PRINT = "print:border-print-ink print:text-print-ink";

export const RECEIPT_SEAM_ROW = "relative my-(--gaps-xl)";

export const RECEIPT_SEAM = "relative inset-x-0 translate-y-0 print:hidden";

export const RECEIPT_RULE_PRINT = "hidden border-t border-print-rule print:block";

export const staggerOf = (index: number) => ({ animationDelay: `calc(var(--durations-stagger) * ${index})` });
