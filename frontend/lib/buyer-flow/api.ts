import * as simulation from "@/lib/buyer-flow/data";
import { ApiInvoice, ApiPaymentRecord, ApiQuote, ApiReceipt, mapInvoice, mapPayment, mapQuote, mapReceipt } from "@/lib/buyer-flow/api-mappers";
import { BUYER_API_ROUTES, BuyerApiError, isBuyerSimulationMode, request } from "@/lib/buyer-flow/api-http";
import type { CreateInvoiceInput, FxQuote, LockedQuote, PaymentRecord, PaymentStatus, Receipt, TokenOption, WalletPreview } from "@/lib/buyer-flow/types/contracts";

export { isBuyerSimulationMode } from "@/lib/buyer-flow/api-http";
export { BUYER_API_ROUTES, BuyerApiError } from "@/lib/buyer-flow/api-http";

export async function getFxQuote(currency: FxQuote["fiatCurrency"], amountMinor: FxQuote["fiatMinor"]): Promise<FxQuote> {
    if (isBuyerSimulationMode()) return simulation.getFxQuote(currency, amountMinor);
    const query = new URLSearchParams({ currency, fiatMinor: amountMinor });
    return request<FxQuote>(`${BUYER_API_ROUTES.fx}?${query}`);
}

export async function createInvoice(input: CreateInvoiceInput) {
    if (isBuyerSimulationMode()) return simulation.createInvoice(input);
    const raw = await request<ApiInvoice>(BUYER_API_ROUTES.invoices, {
        method: "POST",
        headers: { "Idempotency-Key": input.idempotencyKey },
        body: {
            fiatCurrency: input.currency,
            fiatMinor: input.amountMinor,
            destination: input.destination,
            note: input.note,
            network: input.network.toUpperCase(),
        },
    });
    return mapInvoice(raw);
}

export async function getInvoice(id: string) {
    if (isBuyerSimulationMode()) return simulation.getInvoice(id);
    return mapInvoice(await request<ApiInvoice>(BUYER_API_ROUTES.invoice(id)));
}

export async function scanWallet(invoiceId: string): Promise<TokenOption[]> {
    if (isBuyerSimulationMode()) return simulation.scanWallet(invoiceId);
    return request<TokenOption[]>(BUYER_API_ROUTES.walletTokens(invoiceId));
}

export async function lockQuote({ invoiceId, token, owner }: { invoiceId: string; token: TokenOption; owner?: string }): Promise<LockedQuote> {
    if (isBuyerSimulationMode()) return simulation.lockQuote({ invoiceId, token });
    if (!owner) throw new BuyerApiError("Connect a wallet before requesting a quote.");
    const raw = await request<ApiQuote>(BUYER_API_ROUTES.quote(invoiceId), {
        method: "POST",
        body: { owner, mint: token.mint },
    });
    return mapQuote(raw, token);
}

export async function previewWallet(address: string): Promise<WalletPreview> {
    if (isBuyerSimulationMode()) return simulation.previewWallet(address);
    return request<WalletPreview>(BUYER_API_ROUTES.walletPreview(address));
}

export async function getReceipt(invoiceId: string): Promise<Receipt> {
    if (isBuyerSimulationMode()) return simulation.getReceipt(invoiceId);
    return mapReceipt(await request<ApiReceipt>(BUYER_API_ROUTES.receipt(invoiceId)));
}

export async function simulatePayment(invoiceId: string, token: TokenOption, quote: LockedQuote, onStatus: (status: PaymentStatus) => void): Promise<Receipt> {
    if (!isBuyerSimulationMode()) {
        throw new BuyerApiError("Live wallet transaction signing is not enabled in this frontend yet.");
    }
    return simulation.simulatePayment(invoiceId, token, quote, onStatus);
}

export async function submitPayment(input: { invoiceId: string; quoteId: string; signedTransaction: string }): Promise<PaymentRecord> {
    if (isBuyerSimulationMode()) return simulation.submitPayment(input);
    const raw = await request<ApiPaymentRecord>(BUYER_API_ROUTES.payment(input.invoiceId), {
        method: "POST",
        body: {
            quoteId: input.quoteId,
            signedTransaction: input.signedTransaction,
        },
    });
    return mapPayment(raw, input.invoiceId);
}

export async function getPaymentStatus(invoiceId: string): Promise<unknown> {
    if (isBuyerSimulationMode()) return simulation.getPaymentStatus(invoiceId);
    return request<unknown>(BUYER_API_ROUTES.paymentStatus(invoiceId));
}
