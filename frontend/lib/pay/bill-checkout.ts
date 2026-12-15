import { INVOICE_STATUS_MARKS, type StatusTone } from "@/lib/bill/constants";
import { FIAT_DECIMALS, formatToken, formatUsdcAmount, isZero, type FiatCurrency } from "@/lib/money";
import { BILL_CHECKOUT_COPY, BILL_SUBTITLE_COPY, METHOD_ARRIVAL, PRICE_HOLD_COPY } from "@/lib/pay/bill-checkout-copy";
import { COUNTDOWN_WARN_SECONDS, PAY_COPY } from "@/lib/pay/pay-copy";
import { INVOICE_STATUS, type InvoiceStatus } from "@/lib/pay/constants";
import { totalUsdcOf, type QuoteLine } from "@/lib/pay/quote-lines";
import type { BillBoxTone, PriceHoldQuote, PriceLine } from "@/lib/types/bill-checkout";

const SPOKEN_LOCALE = "en";

const SOL_DECIMALS = 9;

const SOL_SYMBOL = "SOL";

const METHOD_JOIN = ", ";

const BOX_TONE: Record<StatusTone, BillBoxTone> = {
    neutral: "due",
    info: "due",
    success: "paid",
    warning: "attention",
    error: "alert",
};

export const billBoxOf = (status: InvoiceStatus): BillBoxTone => BOX_TONE[INVOICE_STATUS_MARKS[status].tone];

export const billSubtitle = (status: InvoiceStatus, reference: string, paidVia?: string | null): string => {
    const tail = status === INVOICE_STATUS.PAID && paidVia ? BILL_SUBTITLE_COPY.paidVia(paidVia) : BILL_SUBTITLE_COPY[status];
    return `${BILL_CHECKOUT_COPY.reference(reference)}${BILL_SUBTITLE_COPY.separator}${tail}`;
};

const currencyNames = new Intl.DisplayNames([SPOKEN_LOCALE], { type: "currency" });

export const spokenFiat = (minor: string, currency: FiatCurrency): string =>
    `${formatToken(minor, FIAT_DECIMALS, null, FIAT_DECIMALS)} ${currencyNames.of(currency) ?? currency}`;

const feeLineOf = ({ sponsored, reimbursementUsdcMinor }: PriceHoldQuote): PriceLine | null => {
    if (!sponsored) return null;
    if (reimbursementUsdcMinor && !isZero(reimbursementUsdcMinor)) {
        return { id: "fee", label: PAY_COPY.feeRepaid, value: formatUsdcAmount(reimbursementUsdcMinor) };
    }
    return { id: "fee", label: PAY_COPY.feeCovered, value: PRICE_HOLD_COPY.free };
};

const rentLineOf = ({ rentLamports }: PriceHoldQuote): PriceLine | null =>
    rentLamports && !isZero(rentLamports)
        ? { id: "rent", label: PAY_COPY.accountRent, value: formatToken(rentLamports, SOL_DECIMALS, SOL_SYMBOL) }
        : null;

export const priceLinesOf = (lines: QuoteLine[], quote: PriceHoldQuote): PriceLine[] => {
    const pays = lines.map<PriceLine>((line) => ({
        id: `pay-${line.mint}`,
        label: PAY_COPY.youPay,
        value: formatToken(line.inBaseUnits, line.decimals, line.symbol),
        emphasize: true,
    }));
    const method: PriceLine = { id: "method", label: PRICE_HOLD_COPY.method, value: lines.map((line) => line.symbol).join(METHOD_JOIN) };
    const gets: PriceLine = { id: "gets", label: PAY_COPY.merchantGets, value: formatUsdcAmount(totalUsdcOf(lines)) };
    const arrival: PriceLine = { id: "arrival", label: PRICE_HOLD_COPY.arrival, value: METHOD_ARRIVAL.detail };
    return [...pays, method, gets, feeLineOf(quote), rentLineOf(quote), arrival].filter((line): line is PriceLine => line !== null);
};

export const runningOut = (seconds: number | null): boolean =>
    seconds !== null && seconds > 0 && seconds <= COUNTDOWN_WARN_SECONDS;
