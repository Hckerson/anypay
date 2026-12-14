import { INVOICE_STATUS, type InvoiceStatus } from "@/lib/pay/constants";

export const BILL_CHECKOUT_COPY = {
    region: "Bill",
    reference: (reference: string) => `Bill ${reference}`,
    usdcHint: "Settles in USDC",
    network: "Network",
} as const;

export const PRICE_HOLD_COPY = {
    region: "Your price",
    free: "Free",
    cancel: "Cancel",
    processing: "Processing...",
    method: "Method",
    arrival: "Estimated arrival",
    runningOut: "Your price runs out soon. Pay now or get a new price.",
    held: (seconds: number) => `Price held for ${seconds} more seconds`,
} as const;

export const METHOD_ARRIVAL = {
    summary: "In seconds",
    detail: "Seconds after you approve",
} as const;

export const BILL_STATUS_WORD: Record<InvoiceStatus, string> = {
    [INVOICE_STATUS.OPEN]: "Due",
    [INVOICE_STATUS.PARTIAL]: "Part paid",
    [INVOICE_STATUS.PAID]: "Paid",
    [INVOICE_STATUS.UNMATCHED]: "Needs review",
    [INVOICE_STATUS.EXPIRED]: "Expired",
    [INVOICE_STATUS.CANCELLED]: "Cancelled",
};

export const BILL_SUBTITLE_COPY = {
    [INVOICE_STATUS.OPEN]: "Due now",
    [INVOICE_STATUS.PARTIAL]: "Select a method to pay",
    [INVOICE_STATUS.PAID]: "Paid",
    [INVOICE_STATUS.UNMATCHED]: "We are checking a payment",
    [INVOICE_STATUS.EXPIRED]: "This bill has expired",
    [INVOICE_STATUS.CANCELLED]: "The vendor cancelled this bill",
    paidVia: (token: string) => `Paid via ${token}`,
    separator: " · ",
} as const;
