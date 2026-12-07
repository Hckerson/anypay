import { createTestReceipt, getTestInvoice, getTestReceipt, signatureToProof } from "@/lib/buyer-flow/pay/test-mode";
import { createTestQuote } from "@/lib/buyer-flow/pay/test-mode-quote";
import { randomTestCode } from "@/lib/buyer-flow/pay/test-mode-storage";
import { delay, simulatedReference } from "@/lib/buyer-flow/simulation-utils";
import type { LockedQuote, PaymentRecord, PaymentStatus, Receipt, TokenOption } from "@/lib/buyer-flow/types/contracts";

export async function getReceipt(invoiceId: string): Promise<Receipt> {
    await delay(160, 460);
    const stored = getTestReceipt(invoiceId);
    if (stored) return stored;

    const invoice = getTestInvoice(invoiceId);
    const isPaidFixture = invoice.status === "paid";
    return {
        invoiceId,
        status: isPaidFixture ? "paid" : "confirming",
        currency: invoice.currency,
        fiatMinor: invoice.amountMinor,
        fxLabel: "₦1,530 = 1 test USDC",
        usdcTargetMinor: invoice.usdcTargetMinor,
        usdcReceivedMinor: isPaidFixture ? invoice.usdcTargetMinor : "0",
        varianceMinor: "0",
        tokenSymbol: "SOL",
        tokenPaidDisplay: isPaidFixture ? "0.138 SOL" : "Awaiting payment",
        signature: isPaidFixture ? simulatedReference() : undefined,
        reference: invoiceId,
        network: invoice.network,
    };
}

export async function simulatePayment(invoiceId: string, token: TokenOption, quote: LockedQuote, onStatus: (status: PaymentStatus) => void): Promise<Receipt> {
    onStatus("signing");
    await delay(250, 780);
    onStatus("submitted");
    await delay(420, 1_100);
    onStatus("confirming");
    await delay(1_250, 3_600);

    const signature = signatureToProof(crypto.getRandomValues(new Uint8Array(64)));
    const receipt = createTestReceipt(invoiceId, token, quote, signature);
    onStatus("success");
    return receipt;
}

export async function submitPayment(input: { invoiceId: string; quoteId: string; signedTransaction: string }): Promise<PaymentRecord> {
    await delay(350, 900);
    return {
        id: `TP-${randomTestCode(10)}`,
        invoiceId: input.invoiceId,
        status: "submitted",
        signature: signatureToProof(crypto.getRandomValues(new Uint8Array(64))),
        elapsedSeconds: "0",
    };
}

export async function getPaymentStatus(invoiceId: string): Promise<unknown> {
    await delay(200, 600);
    const receipt = getTestReceipt(invoiceId);
    if (receipt) {
        return {
            status: receipt.status === "paid" ? "PAID" : "OPEN",
            usdcTargetMinor: receipt.usdcTargetMinor,
            usdcReceivedMinor: receipt.usdcReceivedMinor,
            remainingMinor: "0",
        };
    }
    const invoice = getTestInvoice(invoiceId);
    return {
        status: invoice.status.toUpperCase(),
        usdcTargetMinor: invoice.usdcTargetMinor,
        usdcReceivedMinor: "0",
        remainingMinor: invoice.usdcTargetMinor,
    };
}

export async function lockQuote({ invoiceId, token }: { invoiceId: string; token: TokenOption }): Promise<LockedQuote> {
    await delay(300, 860);
    return createTestQuote(invoiceId, token);
}
