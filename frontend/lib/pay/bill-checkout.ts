import { INVOICE_STATUS_MARKS, type StatusTone } from "@/lib/bill/constants";
import { FIAT_DECIMALS, formatToken, formatUsdc, isZero, type FiatCurrency } from "@/lib/money";
import { PRICE_HOLD_COPY } from "@/lib/pay/bill-checkout-copy";
import { COUNTDOWN_WARN_SECONDS, PAY_COPY } from "@/lib/pay/pay-copy";
import { INVOICE_STATUS, type InvoiceStatus } from "@/lib/pay/constants";
import { totalUsdcOf, type QuoteLine } from "@/lib/pay/quote-lines";
import type { BillBoxTone, PriceHoldQuote, PriceLine } from "@/lib/types/bill-checkout";
import type { TagKind, TagState } from "@/lib/ui/status-tag";

const SPOKEN_LOCALE = "en";

const SOL_DECIMALS = 9;

const SOL_SYMBOL = "SOL";

const STATUS_KIND: Record<InvoiceStatus, TagKind> = {
    [INVOICE_STATUS.OPEN]: "idle",
    [INVOICE_STATUS.PARTIAL]: "idle",
    [INVOICE_STATUS.PAID]: "done",
    [INVOICE_STATUS.UNMATCHED]: "failed",
    [INVOICE_STATUS.EXPIRED]: "failed",
    [INVOICE_STATUS.CANCELLED]: "failed",
};

const stateOf = (status: InvoiceStatus): TagState => ({ ...INVOICE_STATUS_MARKS[status], kind: STATUS_KIND[status] });

export const BILL_STATUS_STATES: Record<InvoiceStatus, TagState> = {
    [INVOICE_STATUS.OPEN]: stateOf(INVOICE_STATUS.OPEN),
    [INVOICE_STATUS.PARTIAL]: stateOf(INVOICE_STATUS.PARTIAL),
    [INVOICE_STATUS.PAID]: stateOf(INVOICE_STATUS.PAID),
    [INVOICE_STATUS.UNMATCHED]: stateOf(INVOICE_STATUS.UNMATCHED),
    [INVOICE_STATUS.EXPIRED]: stateOf(INVOICE_STATUS.EXPIRED),
    [INVOICE_STATUS.CANCELLED]: stateOf(INVOICE_STATUS.CANCELLED),
};

const BOX_TONE: Record<StatusTone, BillBoxTone> = {
    neutral: "due",
    info: "due",
    success: "paid",
    warning: "attention",
    error: "alert",
};

export const billBoxOf = (status: InvoiceStatus): BillBoxTone => BOX_TONE[INVOICE_STATUS_MARKS[status].tone];

const currencyNames = new Intl.DisplayNames([SPOKEN_LOCALE], { type: "currency" });

export const spokenFiat = (minor: string, currency: FiatCurrency): string =>
    `${formatToken(minor, FIAT_DECIMALS, null, FIAT_DECIMALS)} ${currencyNames.of(currency) ?? currency}`;

const feeLineOf = ({ sponsored, reimbursementUsdcMinor }: PriceHoldQuote): PriceLine | null => {
    if (!sponsored) return null;
    if (reimbursementUsdcMinor && !isZero(reimbursementUsdcMinor)) {
        return { id: "fee", label: PAY_COPY.feeRepaid, value: formatUsdc(reimbursementUsdcMinor) };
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
    const gets: PriceLine = { id: "gets", label: PAY_COPY.merchantGets, value: formatUsdc(totalUsdcOf(lines)) };
    return [...pays, gets, feeLineOf(quote), rentLineOf(quote)].filter((line): line is PriceLine => line !== null);
};

export const runningOut = (seconds: number | null): boolean =>
    seconds !== null && seconds > 0 && seconds <= COUNTDOWN_WARN_SECONDS;
