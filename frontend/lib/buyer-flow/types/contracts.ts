export type IntegerString = `${bigint}`;
export type Currency = "NGN" | "USD" | "EUR" | "GBP";
export type Network = "devnet" | "mainnet";
export type SafetyLevel = "safe" | "premium" | "risky";
export type InvoiceStatus = "open" | "paid" | "cancelled";
export type PaymentStatus = "idle" | "signing" | "submitted" | "confirming" | "success" | "partial" | "unmatched" | "failed";
export type ReceiptStatus = "confirming" | "paid" | "partial" | "unmatched";

export interface FxQuote {
    fiatCurrency: Currency;
    fiatMinor: IntegerString;
    usdcMinor: IntegerString;
    asOf: string;
    source: "coingecko";
}

export interface CreateInvoiceInput {
    amountMinor: IntegerString;
    currency: Currency;
    destination: string;
    note?: string;
    network: Network;
    idempotencyKey: string;
}

export interface Invoice {
    id: string;
    amountMinor: IntegerString;
    currency: Currency;
    destination: string;
    note?: string;
    network: Network;
    usdcTargetMinor: IntegerString;
    status: InvoiceStatus;
    checkoutUrl: string;
    blinkUrl: string;
    solanaPayUrl: string;
}

export interface TokenOption {
    mint: string;
    symbol: string;
    name: string;
    decimals: number;
    balanceBaseUnits: IntegerString;
    displayBalance: string;
    requiredBaseUnits: IntegerString;
    requiredDisplay: string;
    safety: SafetyLevel;
    safetyLabel: string;
    reasons: string[];
    coverable: boolean;
    priceSource: "coingecko" | "geckoterminal";
}

export interface LockedQuote {
    id: string;
    tokenMint: string;
    tokenSymbol: string;
    inputBaseUnits: IntegerString;
    inputDisplay: string;
    usdcOutputMinor: IntegerString;
    premiumBps: IntegerString;
    refreshDeltaBps?: IntegerString;
    expiresAt: string;
    unsignedTransaction?: string;
}

export interface PaymentRecord {
    id: string;
    invoiceId: string;
    status: PaymentStatus;
    signature?: string;
    elapsedSeconds?: IntegerString;
}

export interface WalletPreview {
    address: string;
    tokens: TokenOption[];
    network: "mainnet";
    readOnly: true;
}

export interface Receipt {
    invoiceId: string;
    status: ReceiptStatus;
    currency: Currency;
    fiatMinor: IntegerString;
    fxLabel: string;
    usdcTargetMinor: IntegerString;
    usdcReceivedMinor: IntegerString;
    varianceMinor: IntegerString;
    tokenSymbol: string;
    tokenPaidDisplay: string;
    signature?: string;
    reference: string;
    network: Network;
}
