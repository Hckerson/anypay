import type { InvoiceResponseDto, QuoteResponseDto, ScanResponseDto, TokenOptionDto } from "@/lib/contract/schemas";
import { quoteLines } from "@/lib/pay/quote-lines";
import type { CheckoutBill, PriceHoldQuote } from "@/lib/types/bill-checkout";

export const BILL_SAMPLE_OWNER = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";

export const BILL_SAMPLE_INVOICE: Pick<InvoiceResponseDto, keyof CheckoutBill> = {
    destination: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    fiatCurrency: "NGN",
    fiatMinor: "2500000",
    network: "DEVNET",
    note: "Two bags of rice and delivery to Yaba.",
    reference: "INV-2048",
    status: "OPEN",
    usdcTargetMinor: "18280000",
};

export const BILL_SAMPLE_STATUSES = ["OPEN", "PARTIAL", "PAID", "UNMATCHED", "EXPIRED", "CANCELLED"] as const;

const option = (fields: Partial<TokenOptionDto> & Pick<TokenOptionDto, "mint">): TokenOptionDto => ({
    balanceBaseUnits: "0",
    change24hBps: null,
    covers: true,
    decimals: 6,
    feeCovered: false,
    logoUrl: null,
    name: null,
    premiumBps: null,
    priceUsdScaled: "1000000",
    reasons: [],
    safety: "SAFE",
    symbol: null,
    valueUsdMicro: "0",
    ...fields,
});

export const BILL_SAMPLE_SCAN: ScanResponseDto = {
    network: "DEVNET",
    options: [
        option({
            mint: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
            symbol: "USDC",
            name: "USD Coin",
            balanceBaseUnits: "42500000",
            valueUsdMicro: "42500000",
            feeCovered: true,
        }),
        option({
            mint: "So11111111111111111111111111111111111111112",
            symbol: "SOL",
            name: "Solana",
            decimals: 9,
            balanceBaseUnits: "310000000",
            valueUsdMicro: "44020000",
            premiumBps: 35,
        }),
        option({
            mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
            symbol: "BONK",
            name: "Bonk",
            decimals: 5,
            balanceBaseUnits: "120000000000",
            valueUsdMicro: "12400000",
            covers: false,
            safety: "CAUTION",
            premiumBps: 180,
        }),
        option({ mint: "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin", symbol: "WIF", decimals: 6, balanceBaseUnits: "8000000", valueUsdMicro: "19900000", safety: null }),
    ],
    excluded: [
        {
            mint: "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr",
            symbol: "POPCAT",
            name: "Popcat",
            decimals: 9,
            balanceBaseUnits: "2000000000",
            reason: "NO_ROUTE",
            reasonText: "No swap route to USDC right now.",
        },
    ],
    remainingUsdcMinor: "18280000",
    scannedAt: "2026-12-13T15:00:00Z",
    source: "Jupiter",
    suggestedIndex: 0,
};

export const BILL_SAMPLE_EMPTY_SCAN: ScanResponseDto = { ...BILL_SAMPLE_SCAN, options: [], suggestedIndex: null };

export const BILL_SAMPLE_QUOTE: QuoteResponseDto = {
    createsAccounts: true,
    expiresAt: "2026-12-13T15:01:00Z",
    inBaseUnits: "18290000",
    mint: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
    outUsdcMinor: "18280000",
    quoteId: "8d1f3b2a-6c4e-4f7a-9b21-3e5d0c7a9f12",
    reimbursementUsdcMinor: "4100",
    rentLamports: "2039280",
    sponsored: true,
    transaction: "",
};

export const BILL_SAMPLE_LINES = quoteLines([BILL_SAMPLE_QUOTE], BILL_SAMPLE_SCAN.options, undefined);

export const BILL_SAMPLE_HOLD: PriceHoldQuote = {
    sponsored: BILL_SAMPLE_QUOTE.sponsored,
    reimbursementUsdcMinor: BILL_SAMPLE_QUOTE.reimbursementUsdcMinor,
    rentLamports: BILL_SAMPLE_QUOTE.rentLamports,
};

export const BILL_SAMPLE_SECONDS = [42, 12, 0] as const;
