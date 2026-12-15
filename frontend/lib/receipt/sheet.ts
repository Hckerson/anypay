import { shortAddress } from "@/lib/address";
import { INVOICE_STATUS_MARKS, type StatusTone } from "@/lib/bill/constants";
import { NETWORK_LABELS, payRoute } from "@/lib/constants";
import type { InvoiceResponseDto, ReceiptPaymentDto, ReceiptResponseDto } from "@/lib/contract/schemas";
import { explorerTxUrl } from "@/lib/explorer";
import { FIAT_DECIMALS, formatFiat, formatToken, formatUsdcAmount, isZero, roundUp, USDC_DECIMALS } from "@/lib/money";
import { INVOICE_STATUS } from "@/lib/pay/constants";
import { LEG_STATUS_MARKS, RECEIPT_COPY, RECEIPT_OUTCOMES, RECEIPT_TIME_FORMAT } from "@/lib/receipt/constants";
import { remainingMinor } from "@/lib/receipt/remaining";

export type ReceiptStamp = { label: string; tone: StatusTone };

export type ReceiptTime = { iso: string; text: string };

export type ReceiptRow = {
    key: string;
    mint: string;
    amount: string;
    settled: string;
    mark: { label: string; tone: StatusTone; solid: boolean };
    signature: { full: string; short: string; href: string } | null;
};

export type ReceiptTotals = {
    bill: string;
    rate: string;
    target: string;
    received: string;
    overpaid: string | null;
    verifiedAt: ReceiptTime | null;
    dueMinor: string;
};

export type ReceiptSheetModel = {
    title: string;
    body: string;
    stamp: ReceiptStamp;
    badge: { label: string; tone: StatusTone };
    reference: string | null;
    network: string;
    issued: ReceiptTime | null;
    paidTo: string | null;
    note: string;
    rows: ReceiptRow[];
    totals: ReceiptTotals;
    pay: { href: string; label: string } | null;
};

const ONE_USDC = (BigInt(10) ** BigInt(USDC_DECIMALS)).toString();

const timeFormat = new Intl.DateTimeFormat("en-US", RECEIPT_TIME_FORMAT);

const timeOf = (iso: string | null | undefined): ReceiptTime | null => (iso ? { iso, text: timeFormat.format(new Date(iso)) } : null);

const rateOf = (receipt: ReceiptResponseDto): string => {
    const { whole, fraction } = roundUp(receipt.fxRateScaled, receipt.fxRateScale, FIAT_DECIMALS);
    return RECEIPT_COPY.rateValue(formatUsdcAmount(ONE_USDC), formatFiat(`${whole}${fraction}`, receipt.fiatCurrency));
};

const rowOf = (payment: ReceiptPaymentDto, index: number, network: ReceiptResponseDto["network"]): ReceiptRow => {
    const mark = LEG_STATUS_MARKS[payment.status];
    return {
        key: payment.signature ?? `${payment.mint}-${index}`,
        mint: shortAddress(payment.mint),
        amount: formatToken(payment.inBaseUnits, payment.decimals, payment.symbol ?? null),
        settled: payment.usdcDeltaMinor ? formatUsdcAmount(payment.usdcDeltaMinor) : RECEIPT_COPY.notSettled,
        mark: { label: mark.label, tone: mark.tone, solid: Boolean(mark.solid) },
        signature: payment.signature
            ? { full: payment.signature, short: shortAddress(payment.signature), href: explorerTxUrl(payment.signature, network) }
            : null,
    };
};

const payOf = (receipt: ReceiptResponseDto, invoice: InvoiceResponseDto | null) => {
    if (receipt.status !== INVOICE_STATUS.OPEN && receipt.status !== INVOICE_STATUS.PARTIAL) return null;
    const label = receipt.status === INVOICE_STATUS.PARTIAL ? RECEIPT_COPY.payRest : RECEIPT_COPY.payBill;
    return { href: invoice?.checkoutPath ?? payRoute(receipt.id), label };
};

const unproven = (receipt: ReceiptResponseDto): ReceiptResponseDto =>
    receipt.status === INVOICE_STATUS.PAID && receipt.payments.length === 0 ? { ...receipt, status: INVOICE_STATUS.OPEN } : receipt;

export function receiptSheetOf(proof: ReceiptResponseDto, invoice: InvoiceResponseDto | null): ReceiptSheetModel {
    const receipt = unproven(proof);
    const outcome = RECEIPT_OUTCOMES[receipt.status];
    const dueMinor = receipt.status === INVOICE_STATUS.PAID ? "0" : remainingMinor(receipt.usdcTargetMinor, receipt.usdcReceivedMinor);
    const partial = receipt.status === INVOICE_STATUS.PARTIAL;
    return {
        title: outcome.title,
        body: partial ? RECEIPT_COPY.partialBody(formatUsdcAmount(dueMinor)) : outcome.body,
        stamp: { label: outcome.stamp, tone: INVOICE_STATUS_MARKS[receipt.status].tone },
        badge: INVOICE_STATUS_MARKS[receipt.status],
        reference: invoice?.reference ?? null,
        network: NETWORK_LABELS[receipt.network],
        issued: timeOf(invoice?.createdAt),
        paidTo: invoice?.destination ?? null,
        note: invoice ? (invoice.note ?? RECEIPT_COPY.noNote) : RECEIPT_COPY.unavailable,
        rows: receipt.payments.map((payment, index) => rowOf(payment, index, receipt.network)),
        totals: {
            bill: formatFiat(receipt.fiatMinor, receipt.fiatCurrency),
            rate: rateOf(receipt),
            target: formatUsdcAmount(receipt.usdcTargetMinor),
            received: formatUsdcAmount(receipt.usdcReceivedMinor),
            overpaid: receipt.overpayMinor && !isZero(receipt.overpayMinor) ? formatUsdcAmount(receipt.overpayMinor) : null,
            verifiedAt: timeOf(receipt.verifiedAt),
            dueMinor,
        },
        pay: payOf(receipt, invoice),
    };
}
