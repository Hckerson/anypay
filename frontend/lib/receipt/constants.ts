import type { StatusTone } from "@/lib/bill/constants";
import { PAYMENT_STATUS, type PaymentStatus } from "@/lib/pay/constants";

export const LEG_STATUS_MARKS: Record<
    PaymentStatus,
    { tone: StatusTone; label: string; solid?: boolean }
> = {
    [PAYMENT_STATUS.PENDING]: { tone: "neutral", label: "Confirming" },
    [PAYMENT_STATUS.CONFIRMED]: { tone: "success", label: "Confirmed" },
    [PAYMENT_STATUS.SHORT]: { tone: "warning", label: "Short" },
    [PAYMENT_STATUS.UNMATCHED]: { tone: "warning", label: "Not matched" },
    [PAYMENT_STATUS.DUPLICATE]: { tone: "info", label: "Paid twice" },
    [PAYMENT_STATUS.FAILED]: { tone: "error", label: "Failed", solid: true },
};

export const RECEIPT_TIME_ZONE = "UTC";

export const RECEIPT_TIME_FORMAT: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: RECEIPT_TIME_ZONE,
    timeZoneName: "short",
};

export const RECEIPT_METADATA = {
    title: "Payment receipt",
    description: "Paid in USDC on Solana, verified on-chain.",
    robots: { index: false, follow: false },
} as const;

export const RECEIPT_COPY = {
    billPaid: "Bill paid",
    verified: "Verified on-chain",
    verifiedAt: "Verified",
    paidTo: "Paid to",
    vendorReceived: "Vendor received",
    overpaid: "Overpaid",
    note: "Note",
    legsTitle: "Payments",
    legsCaption: "Each token paid, what it settled as, and its transaction.",
    paidWith: "Paid with",
    settledAs: "Settled as",
    transaction: "Transaction",
    notSettled: "Not settled",
    noSignature: "No transaction yet",
    viewOnSolscan: "View on Solscan",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    copyFailed: "Copy failed. Copy the address bar instead.",
    print: "Print",
    pendingTitle: "Payment not verified yet",
    pendingBody:
        "This receipt appears once the payment is confirmed on-chain. Go back to the bill to finish or check the payment.",
    partialBody: (remaining: string) =>
        `Part of this bill is paid. ${remaining} is still to pay.`,
    backToPayment: "Back to payment",
    notFoundTitle: "Receipt not found",
    notFoundBody: "We couldn't find this receipt. Check the link you were sent.",
    notFoundAction: "Go home",
    errorTitle: "We couldn't load this receipt",
    errorBody: "Something went wrong reading it. Try again.",
} as const;

export const RECEIPT_IDS = {
    heading: "receipt-heading",
    legs: "receipt-legs-heading",
} as const;

export const RECEIPT_PAGE_CLASS =
    "mx-auto flex w-full max-w-prose flex-col gap-(--gaps-lg) px-(--paddings-md) py-(--paddings-lg) lg:py-(--paddings-xl)";
