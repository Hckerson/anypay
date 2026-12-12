import type { SafetyLevel } from "@/lib/contract/schemas";

export const SAFETY_LABEL: Record<SafetyLevel, string> = {
    SAFE: "Safe to pay with",
    CAUTION: "Low liquidity, may cost more",
    RISKY: "Risky token",
    UNKNOWN: "Can't check",
};

export const SAFETY_STATE_LABEL = {
    unchecked: "Not checked",
    checking: "Checking",
    failed: "Couldn't check",
} as const;

export const SAFETY_TONE = {
    SAFE: "success",
    CAUTION: "warning",
    RISKY: "error",
    UNKNOWN: "neutral",
} as const satisfies Record<SafetyLevel, string>;

export const PICKER_COPY = {
    title: "Pay with",
    covers: "Covers the bill",
    partial: "Not enough on its own",
    excluded: "Can't pay with",
    skipped: "Skipped as risky",
    skippedBody:
        "Left out of the automatic plan. You can still pick them yourself from your tokens.",
    empty: "This wallet holds nothing that can pay this bill.",
    emptyHint: "Add SOL or USDC to this wallet, or connect another one.",
    unpriced: "We couldn't price any token in this wallet right now.",
    error: "We couldn't read this wallet's tokens.",
    retry: "Try again",
    loading: "Reading your wallet",
    found: (count: number) =>
        `${count} ${count === 1 ? "token" : "tokens"} can pay this bill.`,
    reasonsLabel: "Why",
    suggested: "Suggested",
    connect: "Connect a wallet to see what you can pay with.",
    plan: "Pay with several tokens",
    planChecking: "Checking which tokens can combine",
    planShort: "Even together, your tokens are short by",
    planBody:
        "Combine up to three tokens to cover the bill. Each one is signed in the same step.",
    premium: "over market",
} as const;

export const RISKY_CONFIRM_COPY = {
    title: "Pay with a risky token?",
    body: "This token may not be worth its listed price, and the swap may cost more than shown. The payment can't be undone once it lands.",
    acknowledge: "I understand this token is risky",
    cancel: "Pick a safer token",
    confirm: "Pay with risky token",
} as const;

export const PREVIEW_COPY = {
    title: "Preview with a real wallet",
    body: "Paste any Solana mainnet address to see its tokens priced and checked. Read only: nothing is signed.",
    label: "Mainnet wallet address",
    submit: "Preview",
    sample: "Use a sample wallet",
    total: "Total value",
    invalid: "That isn't a Solana address.",
    empty: "This wallet holds no priced tokens.",
    error: "We couldn't read this wallet.",
    check: "Check safety",
    checkNext: "Check next 10",
    paste: "Paste",
    checked: (count: number) => `Checked ${count} tokens.`,
    unpriced: "No price",
    unpricedCount: (count: number) =>
        `${count} more ${count === 1 ? "token has" : "tokens have"} no price and ${count === 1 ? "is" : "are"} left out.`,
    caption:
        "Tokens in this wallet on Solana mainnet, priced by CoinGecko. Read only.",
    columns: {
        token: "Token",
        safety: "Safety",
        balance: "Balance",
        value: "Value",
    },
    retryCheck: "Retry",
    readOnly: "Read only",
} as const;

export const PREVIEW_SAMPLE_ADDRESS =
    "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";

export const PREVIEW_SAFETY_AUTO_COUNT = 10;

export const PREVIEW_SAFETY_CONCURRENCY = 2;

export const PICKER_ROW_ID_PREFIX = "token-option-";

export const PICKER_TITLE_ID = "token-picker-title";
