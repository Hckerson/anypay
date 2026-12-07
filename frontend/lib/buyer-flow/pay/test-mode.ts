import bs58 from "bs58";
import { CURRENCY_SYMBOLS } from "@/lib/buyer-flow/constants";
import { formatInteger } from "@/lib/buyer-flow/money";
import { randomTestCode, readTestMap, TEST_STORAGE_KEYS, writeTestMap } from "@/lib/buyer-flow/pay/test-mode-storage";
import type { CreateInvoiceInput, Currency, Invoice, IntegerString, LockedQuote, Receipt, TokenOption } from "@/lib/buyer-flow/types/contracts";

const FIAT_MINOR_PER_USDC: Record<Currency, bigint> = {
    NGN: BigInt("153000"),
    USD: BigInt("100"),
    EUR: BigInt("92"),
    GBP: BigInt("79"),
};

export function fiatToUsdcMinor(amountMinor: IntegerString, currency: Currency): IntegerString {
    return `${(BigInt(amountMinor) * BigInt("1000000")) / FIAT_MINOR_PER_USDC[currency]}`;
}

export async function createTestInvoice(input: CreateInvoiceInput): Promise<Invoice> {
    const intents = readTestMap<string>(TEST_STORAGE_KEYS.idempotency);
    const existingId = intents[input.idempotencyKey];
    if (existingId) {
        const existing = readTestMap<Invoice>(TEST_STORAGE_KEYS.invoices)[existingId];
        if (existing) return existing;
    }
    const id = `TST-${randomTestCode(8)}`;
    const invoice: Invoice = {
        id,
        amountMinor: input.amountMinor,
        currency: input.currency,
        destination: input.destination,
        note: input.note,
        network: "devnet",
        usdcTargetMinor: fiatToUsdcMinor(input.amountMinor, input.currency),
        status: "open",
        checkoutUrl: `/pay/${id}`,
        blinkUrl: `https://dial.to/?action=solana-action:anypay.test/pay/${id}`,
        solanaPayUrl: `solana:${input.destination}?reference=${id}&label=AnyPay%20Test`,
    };
    const invoices = readTestMap<Invoice>(TEST_STORAGE_KEYS.invoices);
    invoices[id] = invoice;
    writeTestMap(TEST_STORAGE_KEYS.invoices, invoices);
    intents[input.idempotencyKey] = id;
    writeTestMap(TEST_STORAGE_KEYS.idempotency, intents);
    return invoice;
}

export function getTestInvoice(id: string): Invoice {
    const stored = readTestMap<Invoice>(TEST_STORAGE_KEYS.invoices)[id];
    if (stored) return stored;
    const status = id.toLowerCase().includes("cancelled") ? "cancelled" : id.toLowerCase().includes("paid") ? "paid" : "open";
    return {
        id,
        amountMinor: "25000000",
        currency: "NGN",
        destination: "7mAPy6UhQ3Jk2wYvGqF8Fdm8nRvKxSVUQ9TsszBqWwX",
        note: "Weekend catering deposit",
        network: "devnet",
        usdcTargetMinor: "163398692",
        status,
        checkoutUrl: `/pay/${id}`,
        blinkUrl: `https://dial.to/?action=solana-action:anypay.test/pay/${id}`,
        solanaPayUrl: `solana:7mAPy6UhQ3Jk2wYvGqF8Fdm8nRvKxSVUQ9TsszBqWwX?reference=${id}&label=AnyPay%20Test`,
    };
}

export function signatureToProof(signature: Uint8Array): string {
    return bs58.encode(signature);
}

export function createTestReceipt(invoiceId: string, token: TokenOption, quote: LockedQuote, signature: string): Receipt {
    const invoice = getTestInvoice(invoiceId);
    const rateMinor = FIAT_MINOR_PER_USDC[invoice.currency];
    const overpayBps = BigInt(crypto.getRandomValues(new Uint16Array(1))[0] % 26);
    const received = BigInt(invoice.usdcTargetMinor) + (BigInt(invoice.usdcTargetMinor) * overpayBps) / BigInt("10000");
    const tokenPaid = BigInt(quote.inputBaseUnits) + (BigInt(quote.inputBaseUnits) * overpayBps) / BigInt("10000");
    const receipt: Receipt = {
        invoiceId,
        status: "paid",
        currency: invoice.currency,
        fiatMinor: invoice.amountMinor,
        fxLabel: `${CURRENCY_SYMBOLS[invoice.currency]}${formatInteger(rateMinor, 2)} = 1 test USDC`,
        usdcTargetMinor: invoice.usdcTargetMinor,
        usdcReceivedMinor: `${received}`,
        varianceMinor: `${received - BigInt(invoice.usdcTargetMinor)}`,
        tokenSymbol: token.symbol,
        tokenPaidDisplay: `${formatInteger(tokenPaid, token.decimals)} ${token.symbol}`,
        signature,
        reference: invoiceId,
        network: "devnet",
    };
    const receipts = readTestMap<Receipt>(TEST_STORAGE_KEYS.receipts);
    receipts[invoiceId] = receipt;
    writeTestMap(TEST_STORAGE_KEYS.receipts, receipts);
    const invoices = readTestMap<Invoice>(TEST_STORAGE_KEYS.invoices);
    if (invoices[invoiceId]) {
        invoices[invoiceId] = { ...invoices[invoiceId], status: "paid" };
        writeTestMap(TEST_STORAGE_KEYS.invoices, invoices);
    }
    return receipt;
}

export function getTestReceipt(invoiceId: string): Receipt | null {
    return readTestMap<Receipt>(TEST_STORAGE_KEYS.receipts)[invoiceId] ?? null;
}
