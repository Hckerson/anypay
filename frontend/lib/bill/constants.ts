import { INVOICE_STATUS, type InvoiceStatus } from "@/lib/pay/constants";

export type StatusTone = "neutral" | "info" | "success" | "warning" | "error";

export const INVOICE_STATUS_MARKS: Record<
    InvoiceStatus,
    { tone: StatusTone; label: string }
> = {
    [INVOICE_STATUS.OPEN]: { tone: "neutral", label: "Awaiting payment" },
    [INVOICE_STATUS.PARTIAL]: { tone: "warning", label: "Part paid" },
    [INVOICE_STATUS.PAID]: { tone: "success", label: "Paid" },
    [INVOICE_STATUS.UNMATCHED]: { tone: "error", label: "Needs review" },
    [INVOICE_STATUS.EXPIRED]: { tone: "neutral", label: "Expired" },
    [INVOICE_STATUS.CANCELLED]: { tone: "neutral", label: "Cancelled" },
};

export const RECEIVED_TICKS = 24;

export const BILL_COPY = {
    amountDue: "Amount due",
    vendorReceives: "Vendor receives",
    paysTo: "Pays to",
    note: "Note",
    noNote: "No note",
    received: (received: string, target: string) =>
        `${received} of ${target} received`,
    remaining: (remaining: string) => `${remaining} left to pay`,
    loadFailed: "We couldn't load this bill.",
    retry: "Try again",
} as const;
