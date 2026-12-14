import {
    invoiceResponseDtoSchema,
    paymentResponseDtoSchema,
    type FieldErrorReason,
    type InvoiceResponseDto,
    type PayErrorCode,
    type PaymentResponseDto,
} from "@/lib/contract/schemas";

export type InvoiceStatus = InvoiceResponseDto["status"];

export type PaymentStatus = PaymentResponseDto["status"];

export const INVOICE_STATUS = invoiceResponseDtoSchema.shape.status.enum;

export const PAYMENT_STATUS = paymentResponseDtoSchema.shape.status.enum;

export const TERMINAL_INVOICE_STATUSES: ReadonlySet<InvoiceStatus> = new Set([
    INVOICE_STATUS.PAID,
    INVOICE_STATUS.UNMATCHED,
    INVOICE_STATUS.EXPIRED,
    INVOICE_STATUS.CANCELLED,
]);

export const TERMINAL_PAYMENT_STATUSES: ReadonlySet<PaymentStatus> = new Set([
    PAYMENT_STATUS.CONFIRMED,
    PAYMENT_STATUS.SHORT,
    PAYMENT_STATUS.UNMATCHED,
    PAYMENT_STATUS.DUPLICATE,
    PAYMENT_STATUS.FAILED,
]);

export const LANDED_PAYMENT_STATUSES: ReadonlySet<PaymentStatus> = new Set([
    PAYMENT_STATUS.CONFIRMED,
    PAYMENT_STATUS.SHORT,
    PAYMENT_STATUS.UNMATCHED,
    PAYMENT_STATUS.DUPLICATE,
]);

export const isTerminalInvoice = (status: InvoiceStatus | undefined) =>
    status !== undefined && TERMINAL_INVOICE_STATUSES.has(status);

export const STATUS_POLL_MS = 2_000;

export const LANDING_TIMEOUT_MS = 90_000;

export const COUNTDOWN_TICK_MS = 1_000;

export const SLOW_DATA_STALE_MS = 5 * 60_000;

export const QUERY_RETRY_LIMIT = 2;

export const QUOTE_QUERY_OPTIONS = {
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
} as const;


export const PAY_ACTION = {
    payOwnFee: "payOwnFee",
    retry: "retry",
    pickAnotherToken: "pickAnotherToken",
    wait: "wait",
    replan: "replan",
    requote: "requote",
    fixFields: "fixFields",
    none: "none",
} as const;

export type PayAction = (typeof PAY_ACTION)[keyof typeof PAY_ACTION];

export const PAY_ERROR_ACTION: Record<PayErrorCode, PayAction> = {
    VALIDATION: PAY_ACTION.fixFields,
    NOT_FOUND: PAY_ACTION.none,
    INVOICE_NOT_PAYABLE: PAY_ACTION.none,
    QUOTE_EXPIRED: PAY_ACTION.requote,
    PRICE_UNAVAILABLE: PAY_ACTION.retry,
    ROUTE_UNAVAILABLE: PAY_ACTION.pickAnotherToken,
    ROUTING_UNAVAILABLE: PAY_ACTION.retry,
    RPC_UNAVAILABLE: PAY_ACTION.retry,
    RATE_LIMITED: PAY_ACTION.wait,
    INSUFFICIENT_BALANCE: PAY_ACTION.replan,
    SIMULATION_FAILED: PAY_ACTION.pickAnotherToken,
    AMOUNT_TOO_SMALL: PAY_ACTION.pickAnotherToken,
    SPONSOR_UNAVAILABLE: PAY_ACTION.payOwnFee,
};

export const PAY_ERROR_COPY: Record<PayErrorCode, string> = {
    VALIDATION: "Some details need fixing.",
    NOT_FOUND: "We couldn't find this bill.",
    INVOICE_NOT_PAYABLE: "This bill can't be paid any more.",
    QUOTE_EXPIRED: "The price changed. Refresh to get a new one.",
    PRICE_UNAVAILABLE: "We couldn't get a price right now. Try again.",
    ROUTE_UNAVAILABLE: "This token can't pay this bill. Pick another token.",
    ROUTING_UNAVAILABLE: "The swap service is busy. Try again.",
    RPC_UNAVAILABLE: "The Solana network is busy. Try again.",
    RATE_LIMITED: "Too many tries. Wait a moment.",
    INSUFFICIENT_BALANCE: "Your wallet doesn't hold enough for this. Nothing was charged.",
    SIMULATION_FAILED: "This payment wouldn't go through. Pick another token.",
    AMOUNT_TOO_SMALL: "This amount is too small for this token. Pick another token.",
    SPONSOR_UNAVAILABLE: "Fee cover is off right now. Add a little SOL and pay your own fee.",
};

export const FIELD_ERROR_COPY: Record<FieldErrorReason, string> = {
    BELOW_MIN: "This amount is below the smallest bill we accept.",
    ABOVE_MAX: "This amount is above the largest bill we accept.",
    INVALID_ADDRESS: "That doesn't look like a Solana wallet address.",
    NETWORK_DISABLED: "Real-money payments are off right now. Use devnet test money.",
    INVALID: "Check this value.",
};

export const SIGNING_FAILED ="The wallet didn't sign the payment.";

export const FEE_PAYER_CHANGED = "The wallet changed who pays the network fee.";

export const SIGNER_UNAVAILABLE = "This wallet can't sign transactions.";

export const LANDING_TIMED_OUT = "The first payment hasn't landed yet.";

export const LANDING_FAILED = "The first payment didn't go through.";

export const PLAN_CHOICE = "plan";

export const TOKEN_PARAM = "mint";
