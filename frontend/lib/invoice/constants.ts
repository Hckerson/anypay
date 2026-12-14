import { DEFAULT_FIAT_CURRENCY } from "@/lib/constants";
import type { FiatCurrency } from "@/lib/money";

export const NOTE_MAX_LENGTH = 140;

export const IDEMPOTENCY_KEY_HEADER = "Idempotency-Key";

export const EQUIVALENT_DEBOUNCE_MS = 400;

export const FIAT_CURRENCIES: readonly FiatCurrency[] = ["NGN", "USD", "EUR", "GBP"];

export const CURRENCY_NAMES: Record<FiatCurrency, string> = {
    NGN: "Naira",
    USD: "US dollars",
    EUR: "Euros",
    GBP: "Pounds",
};

export const INITIAL_CURRENCY = DEFAULT_FIAT_CURRENCY as FiatCurrency;

export const INVOICE_FIELDS = {
    fiatCurrency: "fiatCurrency",
    fiatMinor: "fiatMinor",
    destination: "destination",
    note: "note",
    network: "network",
} as const;

export const INVOICE_COPY = {
    title: "Ask for an exact amount. Get paid in USDC.",
    lead: "Your customer pays with any Solana token they hold. You receive USDC in your own wallet.",
    previewLink: "See it on a real wallet first",
    formTitle: "New invoice",
    currency: "Currency",
    amount: "Amount",
    destination: "Your wallet address",
    destinationHint: "USDC arrives here. Paste it from your wallet.",
    note: "Note for your customer (optional)",
    noteLeft: (left: number) => `${left} characters left`,
    network: "Network",
    mainnetChecking: "Checking if Mainnet is open.",
    mainnetClosed: "Mainnet is closed right now, so this invoice uses Devnet test money.",
    submit: "Create invoice",
    submitting: "Creating invoice",
    summaryTitle: "Fix these to continue",
    amountRequired: "Enter an amount.",
    amountInvalid: "Enter an amount like 25000 or 25000.50.",
    belowMin: (min: string) => `The smallest bill is ${min}.`,
    aboveMax: (max: string) => `The largest bill is ${max}.`,
    addressRequired: "Paste your wallet address.",
    noteTooLong: `Keep the note to ${NOTE_MAX_LENGTH} characters.`,
    equivalent: (usdc: string) => `About ${usdc} in USDC at today's rate`,
    equivalentPrompt: "Enter an amount to see the USDC you receive",
    rateLoading: "Getting today's rate",
    rateFailed: "We couldn't get a live rate.",
    retry: "Try again",
    limits: (min: string, max: string) => `From ${min} to ${max}`,
    limitsLoading: "Checking the allowed range",
    limitsUnavailable: "The allowed range is unavailable. We check it when you create the invoice.",
    rateTime: (time: string) => `Rate from ${time}`,
    ready: "Your invoice is ready",
    readySummary: (amount: string, usdc: string) => `${amount} · you receive ${usdc}`,
    checkoutLink: "Checkout link",
    scan: "Scan to pay",
    scanAlt: "QR code with the Solana Pay request for this invoice",
    blink: "Blink link",
    copy: "Copy",
    copied: "Copied",
    openCheckout: "Open the checkout",
    linksLoading: "Getting the QR code and Blink",
    linksFailed: "The QR code and Blink didn't load.",
    another: "Create another invoice",
    titleLead: "Ask for an exact amount.",
    titleRest: "Get paid in USDC.",
    homeLabel: "AnyPay home",
    howTitle: "How it works",
    how: [
        { title: "Bill in your currency", line: "Set a price in naira, dollars, euros or pounds, then share a link, a Solana Pay QR or a Blink." },
        { title: "They pay with any token", line: "Your customer sees which tokens in their wallet cover the bill and whether each is safe to sell, priced live by CoinGecko." },
        { title: "You receive USDC", line: "USDC lands in your wallet, and the receipt is issued only after the payment is verified on-chain." },
    ],
} as const;
