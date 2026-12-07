import { CURRENCY_SYMBOLS } from "@/lib/buyer-flow/constants";
import { formatInteger } from "@/lib/buyer-flow/money";
import { BuyerApiError } from "@/lib/buyer-flow/api-http";
import type { Currency, IntegerString, Invoice, LockedQuote, PaymentRecord, PaymentStatus, Receipt, TokenOption } from "@/lib/buyer-flow/types/contracts";

export interface ApiInvoice {
    id: string;
    status: string;
    network: string;
    fiatCurrency: Currency;
    fiatMinor: string;
    usdcTargetMinor: string;
    destination: string;
    note?: string | null;
    reference?: string;
    checkoutPath?: string;
}

export interface ApiQuote {
    quoteId: string;
    mint: string;
    inBaseUnits: string;
    outUsdcMinor: string;
    expiresAt: string;
    transaction: string;
}

export interface ApiReceipt {
    id: string;
    status: string;
    network: string;
    fiatCurrency: Currency;
    fiatMinor: string;
    fxRateScaled: string;
    usdcTargetMinor: string;
    usdcReceivedMinor: string;
    payments: { mint: string; inBaseUnits: string; signature: string | null }[];
}

export interface ApiPaymentRecord {
    id: string;
    invoiceId?: string;
    status: string;
    signature: string | null;
    elapsedSeconds?: string;
}

export function integerString(value: string, field: string): IntegerString {
    if (!/^-?\d+$/.test(value)) {
        throw new BuyerApiError(`The API returned an invalid ${field} value.`);
    }
    return `${BigInt(value)}`;
}

function mapNetwork(value: string): Invoice["network"] {
    return value.toLowerCase() === "mainnet" ? "mainnet" : "devnet";
}

function mapStatus(value: string): Invoice["status"] {
    const status = value.toLowerCase();
    if (status === "paid") return "paid";
    if (status === "cancelled" || status === "canceled" || status === "expired") return "cancelled";
    return "open";
}

export function mapInvoice(raw: ApiInvoice): Invoice {
    const target = integerString(raw.usdcTargetMinor, "USDC target");
    const checkoutUrl = raw.checkoutPath ?? `/pay/${raw.id}`;
    const usdcMint = raw.network.toLowerCase() === "mainnet" ? "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" : "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";
    const solanaPayUrl = raw.reference ? `solana:${raw.destination}?amount=${formatInteger(BigInt(target), 6)}&spl-token=${usdcMint}&reference=${encodeURIComponent(raw.reference)}&label=AnyPay&message=${encodeURIComponent(`Invoice ${raw.id}`)}` : "";
    return {
        id: raw.id,
        amountMinor: integerString(raw.fiatMinor, "invoice amount"),
        currency: raw.fiatCurrency,
        destination: raw.destination,
        note: raw.note ?? undefined,
        network: mapNetwork(raw.network),
        usdcTargetMinor: target,
        status: mapStatus(raw.status),
        checkoutUrl,
        blinkUrl: "",
        solanaPayUrl,
    };
}

export function mapQuote(raw: ApiQuote, token: TokenOption): LockedQuote {
    const input = integerString(raw.inBaseUnits, "quote input");
    return {
        id: raw.quoteId,
        tokenMint: raw.mint,
        tokenSymbol: token.symbol,
        inputBaseUnits: input,
        inputDisplay: formatInteger(BigInt(input), token.decimals),
        usdcOutputMinor: integerString(raw.outUsdcMinor, "quote output"),
        premiumBps: "0",
        expiresAt: raw.expiresAt,
        unsignedTransaction: raw.transaction,
    };
}

function tokenForMint(mint: string): { symbol: string; decimals: number } {
    if (mint === "So11111111111111111111111111111111111111112") return { symbol: "SOL", decimals: 9 };
    if (mint === "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" || mint === "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU") return { symbol: "USDC", decimals: 6 };
    return { symbol: mint.slice(0, 5), decimals: 6 };
}

export function mapReceipt(raw: ApiReceipt): Receipt {
    const payment = raw.payments[0];
    const paidAmounts = new Map<string, bigint>();
    for (const item of raw.payments) {
        const amount = BigInt(integerString(item.inBaseUnits, "payment amount"));
        paidAmounts.set(item.mint, (paidAmounts.get(item.mint) ?? BigInt("0")) + amount);
    }
    const paidTokens = Array.from(paidAmounts, ([mint, amount]) => ({ ...tokenForMint(mint), amount }));
    const received = integerString(raw.usdcReceivedMinor, "received amount");
    const target = integerString(raw.usdcTargetMinor, "USDC target");
    const rate = formatInteger(BigInt(integerString(raw.fxRateScaled, "FX rate")), 8).replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
    return {
        invoiceId: raw.id,
        status: mapStatus(raw.status) === "paid" ? "paid" : "confirming",
        currency: raw.fiatCurrency,
        fiatMinor: integerString(raw.fiatMinor, "receipt amount"),
        fxLabel: `${CURRENCY_SYMBOLS[raw.fiatCurrency]}${rate} = 1 USDC`,
        usdcTargetMinor: target,
        usdcReceivedMinor: received,
        varianceMinor: `${BigInt(received) - BigInt(target)}`,
        tokenSymbol: paidTokens.length > 1 ? "Multiple" : (paidTokens[0]?.symbol ?? "—"),
        tokenPaidDisplay: paidTokens.length ? paidTokens.map((token) => `${formatInteger(token.amount, token.decimals)} ${token.symbol}`).join(" + ") : "Awaiting payment",
        signature: payment?.signature ?? undefined,
        reference: payment?.signature ?? raw.id,
        network: mapNetwork(raw.network),
    };
}

export function mapPayment(raw: ApiPaymentRecord, invoiceId: string): PaymentRecord {
    const status = raw.status.toLowerCase();
    let mappedStatus: PaymentStatus = "submitted";
    if (status === "confirmed" || status === "success") mappedStatus = "success";
    if (status === "failed") mappedStatus = "failed";
    return {
        id: raw.id,
        invoiceId: raw.invoiceId ?? invoiceId,
        status: mappedStatus,
        signature: raw.signature ?? undefined,
        elapsedSeconds: raw.elapsedSeconds ? integerString(raw.elapsedSeconds, "elapsed time") : undefined,
    };
}
