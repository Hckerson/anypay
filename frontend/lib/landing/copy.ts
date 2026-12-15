export const LANDING_IDS = {
    how: "how-it-works",
    create: "create",
    safety: "safety",
    verified: "verified",
} as const;

export const LANDING_HEADER = {
    nav: "Landing",
    how: "How it works",
    preview: "Preview",
    create: "Create an invoice",
} as const;

export const LANDING_HERO = {
    titleLead: "Ask for an exact amount.",
    titleRest: "Get paid in USDC.",
    lead: "Your customer pays with any Solana token they hold. You receive USDC in your own wallet.",
    create: "Create an invoice",
    preview: "See it on a real wallet",
    facts: [
        "Bill in NGN, USD, EUR or GBP",
        "Link, Solana Pay QR or Blink",
        "Verified on-chain",
    ],
} as const;

export const LANDING_HOW = {
    eyebrow: "How it works",
    titleLead: "Three steps.",
    titleRest: "One\u00a0bill, settled in USDC.",
    steps: [
        {
            title: "Bill in your currency",
            line: "Set an exact amount in naira, dollars, euros or pounds and share it as a link, QR or Blink.",
        },
        {
            title: "They pay with any Solana token",
            line: "Your customer connects Phantom or Solflare, picks a token they already hold and pays with one signature.",
        },
        {
            title: "You receive USDC, verified on-chain",
            line: "USDC lands in your wallet, and the receipt appears only after the server checks the payment on-chain.",
        },
    ],
} as const;

export const LANDING_SAFETY = {
    eyebrow: "Token safety",
    titleLead: "Know what's safe before you pay.",
    titleRest:
        "Every token in the wallet gets a badge, with the reason beside it.",
    rules: [
        {
            level: "RISKY",
            title: "Don't pay with it.",
            line: "The mint or freeze authority is still on, it may be a honeypot, the top 10 holders own over half of it, or its GT Score is under 40.",
        },
        {
            level: "CAUTION",
            title: "May cost more.",
            line: "Pool liquidity is under $10k, or the price moved more than 10% in 24 hours.",
        },
        {
            level: "SAFE",
            title: "Good to pay with.",
            line: "None of the above. Tokens that cover the bill and are cheapest to sell rank first.",
        },
    ],
    example: "Example",
    exampleCaption: "Example wallet. Names and badges only, no balances.",
    exampleTokens: [
        { name: "Example token K", level: "SAFE" },
        { name: "Example token W", level: "CAUTION" },
        { name: "Example token Z", level: "RISKY" },
    ],
    credit: "Safety data",
} as const;

export const LANDING_FEATURES = {
    eyebrow: "Built for small balances",
    titleLead: "Pay with what's in the wallet.",
    titleRest: "Even if it's scattered, even with no SOL.",
    cards: [
        {
            key: "dust",
            titleLead: "Dust pays.",
            titleRest: "Up to three tokens settle one bill.",
            line: "AnyPay picks the fewest, safest holdings that cover the bill and skips risky ones. Your customer approves them all at once.",
        },
        {
            key: "nosol",
            titleLead: "No SOL needed.",
            titleRest: "AnyPay covers the network fee.",
            line: "The relayer pays the fee, and your customer repays it in USDC inside the same transaction.",
        },
    ],
} as const;

export const LANDING_VERIFIED = {
    eyebrow: "Receipts",
    titleLead: "Verified, then receipted.",
    titleRest: "The browser never decides what's paid.",
    lines: [
        {
            title: "Checked on-chain",
            line: "The server finds the payment by its reference and checks your USDC balance change before it issues a receipt.",
        },
        {
            title: "Open on Solscan",
            line: "Every payment on the receipt links to its transaction on Solscan.",
        },
    ],
    receipt: {
        title: "Receipt",
        example: "Example",
        status: "Paid",
        stamp: "PAID",
        billed: "Billed",
        billedValue: "₦25,000.00",
        paidIn: "Paid in",
        paidInValue: "USDC",
        paidTo: "Paid to",
        paidToValue: "Your wallet",
        networkLabel: "Network",
        network: "Solana",
    },
} as const;

export const LANDING_FACTS = {
    title: "AnyPay in numbers",
    facts: [
        { value: "60 s", label: "price hold on every quote" },
        { value: "0 SOL", label: "needed in your customer's wallet" },
        { value: "1", label: "signature to pay" },
        { value: "3", label: "tokens at most per bill" },
    ],
} as const;
