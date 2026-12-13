export const KIT_COLOUR_ROLES = [
    { token: "primary", job: "Action" },
    { token: "primary-light", job: "Action wash" },
    { token: "accent", job: "Selection" },
    { token: "highlight", job: "Highlight" },
    { token: "success", job: "Paid" },
    { token: "warning", job: "Needs attention" },
    { token: "error", job: "Failed" },
    { token: "info", job: "Info" },
    { token: "text", job: "Text" },
    { token: "text-secondary", job: "Secondary text" },
    { token: "border", job: "Border" },
    { token: "background-muted", job: "Muted surface" },
] as const;

export const KIT_TYPE_ROLES = [
    { role: "h1", className: "text-h1" },
    { role: "h2", className: "text-h2" },
    { role: "h3", className: "text-h3" },
    { role: "h4", className: "text-h4" },
    { role: "lg", className: "text-lg" },
    { role: "base", className: "text-base" },
    { role: "label", className: "text-label" },
    { role: "sm", className: "text-sm" },
    { role: "caption", className: "text-caption" },
    { role: "micro", className: "text-micro" },
] as const;

export const KIT_TYPE_SAMPLE = "Pay ₦25,000 with any token";

export const KIT_BUTTON_VARIANTS = ["default", "secondary", "elevated", "outline", "ghost", "link"] as const;

export const KIT_BUTTON_SIZES = ["xs", "sm", "default", "lg"] as const;

export const KIT_ADDRESS = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";

export const KIT_ADDRESS_ZEROS = "0x00F0 · 10,000.00 USDC · 0O0O";

export const KIT_USER = { name: "Ada Obi", email: "ada@anypay.dev" } as const;

export const KIT_USER_COUNT = 12;

export const KIT_CURRENCIES = [
    { value: "NGN", label: "NGN · Naira" },
    { value: "USD", label: "USD · US dollar" },
    { value: "KES", label: "KES · Kenyan shilling" },
] as const;

export const KIT_NETWORKS = [
    { value: "DEVNET", label: "Devnet" },
    { value: "MAINNET", label: "Mainnet" },
] as const;

export const KIT_TOKENS = [
    { value: "SOL", label: "SOL", hint: "0.1214 SOL" },
    { value: "BONK", label: "BONK", hint: "1,204,331 BONK" },
    { value: "USDC", label: "USDC", hint: "18.28 USDC" },
] as const;

export const KIT_FIELD = {
    label: "Amount",
    value: "25000",
    hint: "From ₦100.00 to ₦5,000,000.00",
    error: "Enter an amount of at least ₦100.00",
    note: "Table 4, two jollof plates",
    feeCover: "I cover the network fee",
    terms: "Send me a receipt by email",
} as const;

export const KIT_OVERLAY = {
    open: "Open",
    dialogTitle: "Share this invoice",
    dialogBody: "Send the checkout link or let your customer scan the QR code.",
    alertTitle: "Cancel this invoice?",
    alertBody: "The checkout link stops working. A payment already sent still arrives.",
    alertConfirm: "Cancel invoice",
    alertKeep: "Keep it",
    popoverBody: "The rate comes from CoinGecko and refreshes every minute.",
    tooltip: "Copy the checkout link",
    disclosure: "How is the rate set?",
    disclosureBody: "We read the live CoinGecko price, lock it for the quote window, and round USDC up to the cent.",
    disclosureDescription: "3 steps on every quote",
    disclosureToggle: "Toggle rate steps",
    disclosureRows: [
        { name: "Price source", value: "CoinGecko" },
        { name: "Quote window", value: "60 s" },
        { name: "Rounding", value: "Up to the cent" },
    ],
    toastTitle: "Invoice created",
    toastBody: "₦25,000.00 · you receive $18.28",
    toastFire: "Show toast",
    anchoredFire: "Show anchored toast",
    anchoredTitle: "Link copied",
    meterLabel: "Price locked",
} as const;

export const KIT_STATUS_STATES = {
    paid: { label: "Paid", tone: "success", kind: "done" },
    waiting: { label: "Waiting", tone: "info", kind: "busy" },
    review: { label: "Needs review", tone: "warning", kind: "idle" },
    expired: { label: "Expired", tone: "error", kind: "failed" },
    draft: { label: "Draft", tone: "neutral", kind: "idle" },
} as const;

export const KIT_STATUS_KEYS = ["paid", "waiting", "review", "expired", "draft"] as const;

export const KIT_METER = { value: 42, max: 60, unit: "s" } as const;

export const KIT_PALETTE = {
    open: "Open command palette",
    items: [
        { value: "new-invoice", label: "New invoice" },
        { value: "invoices", label: "Invoices" },
        { value: "users", label: "Users" },
        { value: "settings", label: "Settings" },
    ],
} as const;

export const KIT_BILL = {
    amount: "₦25,000.00",
    network: "Devnet · test money",
} as const;
