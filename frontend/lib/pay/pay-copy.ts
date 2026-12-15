import { LEG_STATUS, type LegStatus } from "@/lib/pay/batch";
import { PAY_ACTION, type PayAction } from "@/lib/pay/constants";

export const PAY_SECTION_TITLE = "Pay";

export const PAY_COPY = {
    connect: "Connect a wallet to see your price.",
    pick: "Pick a token to lock your price.",
    planning: "Working out which tokens to use",
    notPayable: "These tokens can't cover the bill together.",
    shortBy: "Short by",
    quoting: "Locking your price",
    youPay: "You pay",
    merchantGets: "Vendor receives",
    copyVendorAddress: "Copy vendor address",
    copyMyWallet: "Copy my wallet address",
    feeCovered: "Network fee covered by AnyPay",
    feeRepaid: "Network fee (repaid to AnyPay)",
    accountRent: "One-time account setup for the vendor (SOL)",
    priceHeldFor: "Price held for",
    seconds: "s",
    expired: "This price has expired.",
    pay: "Pay",
    paySeveral: "Pay with",
    tokens: "tokens",
    oneApproval: "Your wallet asks once for every token.",
    paying: "Approve in your wallet",
    devnetHint: "Pay this test bill with Phantom or Solflare",
    devnetHintBody: "This bill is on devnet. MetaMask and some other wallets only sign on mainnet, so they won't let you confirm. Connect Phantom or Solflare in devnet mode instead.",
    submitting: "Sending your payment",
    confirming: "Waiting for the network to confirm",
    partial: "Part of the bill is paid.",
    remaining: "Left to pay",
    payRest: "Pay the rest",
    paid: "Paid. Opening your receipt",
    progressLabel: "Payment progress",
    retryIn: "Try again in",
    viewOnExplorer: "View on Solscan",
} as const;

export const ACTION_LABEL: Record<PayAction, string> = {
    [PAY_ACTION.payOwnFee]: "Pay my own fee",
    [PAY_ACTION.retry]: "Try again",
    [PAY_ACTION.pickAnotherToken]: "Pick another token",
    [PAY_ACTION.wait]: "Try again",
    [PAY_ACTION.replan]: "Work out a new plan",
    [PAY_ACTION.requote]: "Get a new price",
    [PAY_ACTION.fixFields]: "Try again",
    [PAY_ACTION.none]: "Try again",
};

export const LEG_COPY: Record<LegStatus, string> = {
    [LEG_STATUS.waiting]: "Waiting",
    [LEG_STATUS.submitting]: "Sending",
    [LEG_STATUS.submitted]: "Sent",
    [LEG_STATUS.landed]: "Landed",
    [LEG_STATUS.failed]: "Failed",
};

export const COUNTDOWN_WARN_SECONDS = 15;

export const QUOTE_LOCK_SECONDS = 60;

export const secondsText = (seconds: number) => `${seconds} seconds`;

export const COUNTDOWN_ANNOUNCE_SECONDS: ReadonlySet<number> = new Set([30, 10]);

export const BILL_NOT_FOUND = {
    title: "Bill not found",
    body: "This payment link doesn't match a bill. Ask the vendor for a new link.",
    action: "Go home",
} as const;

export const BILL_ERROR = {
    title: "This bill didn't load",
    body: "Something went wrong loading this bill. Nothing was charged.",
} as const;

export const PAY_METADATA = {
    title: "Pay a bill",
    description: "Pay this bill with any token in your Solana wallet.",
} as const;

export const payTitle = (amount: string) => `Pay ${amount}`;

export const CLOSED_BILL_COPY = {
    PAID: { title: "This bill is paid", body: "The vendor has the money. Your receipt has the details.", action: "Open receipt" },
    UNMATCHED: { title: "We couldn't verify a payment", body: "A payment didn't match this bill. The vendor will need to review it before anything else is paid." },
    EXPIRED: { title: "This bill has expired", body: "Ask the vendor for a new bill to pay." },
    CANCELLED: { title: "This bill was cancelled", body: "The vendor cancelled this bill. Nothing more can be paid on it." },
} as const;

export const BILL_ERROR_RETRY = "Try again";
