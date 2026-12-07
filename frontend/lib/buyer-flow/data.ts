import { formatInteger } from "@/lib/buyer-flow/money";
import { createTestInvoice, getTestInvoice } from "@/lib/buyer-flow/pay/test-mode";
import { getTestTokens } from "@/lib/buyer-flow/pay/test-mode-tokens";
import { delay, randomInteger } from "@/lib/buyer-flow/simulation-utils";
import type { CreateInvoiceInput, Currency, FxQuote, IntegerString, Invoice, TokenOption, WalletPreview } from "@/lib/buyer-flow/types/contracts";

export { getPaymentStatus, getReceipt, lockQuote, simulatePayment, submitPayment } from "@/lib/buyer-flow/data-payment";

const BASE_FIAT_MINOR_PER_USDC: Record<Currency, bigint> = {
    NGN: BigInt("153000"),
    USD: BigInt("100"),
    EUR: BigInt("92"),
    GBP: BigInt("79"),
};

function randomBps(minimum: number, maximum: number): bigint {
    return BigInt(randomInteger(minimum, maximum));
}

function updatedBalances(tokens: TokenOption[], insufficient: boolean): TokenOption[] {
    return tokens.map((token) => {
        const coverageBps = BigInt(insufficient ? randomInteger(3_500, 9_700) : randomInteger(7_500, 28_000));
        const balance = (BigInt(token.requiredBaseUnits) * coverageBps) / BigInt("10000");
        return {
            ...token,
            balanceBaseUnits: `${balance}`,
            displayBalance: formatInteger(balance, token.decimals),
            coverable: balance >= BigInt(token.requiredBaseUnits),
        };
    });
}

export async function getFxQuote(currency: Currency, amountMinor: IntegerString): Promise<FxQuote> {
    await delay(240, 720);
    const baseRate = BASE_FIAT_MINOR_PER_USDC[currency];
    const movementBps = randomBps(-35, 35);
    const rate = (baseRate * (BigInt("10000") + movementBps)) / BigInt("10000");
    const usdcMinor = (BigInt(amountMinor) * BigInt("1000000")) / rate;
    return {
        fiatCurrency: currency,
        fiatMinor: amountMinor,
        usdcMinor: `${usdcMinor}`,
        asOf: new Date().toISOString(),
        source: "coingecko",
    };
}

export async function createInvoice(input: CreateInvoiceInput): Promise<Invoice> {
    await delay(420, 1_050);
    if (input.network !== "devnet") {
        throw new Error("Mainnet invoice creation is available only in API mode.");
    }
    return createTestInvoice(input);
}

export async function getInvoice(id: string): Promise<Invoice> {
    await delay(180, 520);
    return getTestInvoice(id);
}

export async function scanWallet(invoiceId: string): Promise<TokenOption[]> {
    await delay(460, 1_180);
    const fixture = getTestTokens(invoiceId);
    return updatedBalances(fixture, invoiceId.toLowerCase().includes("empty"));
}

export async function previewWallet(address: string): Promise<WalletPreview> {
    await delay(500, 1_300);
    return {
        address,
        tokens: updatedBalances(getTestTokens("wallet-preview"), false),
        network: "mainnet",
        readOnly: true,
    };
}
