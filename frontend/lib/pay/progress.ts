import type { PaymentResponseDto, StatusResponseDto } from "@/lib/contract/schemas";
import { formatUsdcAmount } from "@/lib/money";
import { PROGRESS_COPY } from "@/lib/pay/checkout-copy";
import { PAYMENT_STATUS } from "@/lib/pay/constants";
import { LEG_STATUS_MARKS, RECEIPT_TIME_ZONE } from "@/lib/receipt/constants";
import { shortAddress } from "@/lib/address";
import type { PaymentDetail, TransactionGroup, TransactionItem } from "@/lib/types";

const LOCALE = "en-US";
const DAY_MS = 86_400_000;

const timeFormat = new Intl.DateTimeFormat(LOCALE, { hour: "numeric", minute: "2-digit", timeZone: RECEIPT_TIME_ZONE, timeZoneName: "short" });
const dayFormat = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", timeZone: RECEIPT_TIME_ZONE });

const startOfDay = (at: number) => {
    const date = new Date(at);
    date.setUTCHours(0, 0, 0, 0);
    return date.getTime();
};

export const dayLabel = (iso: string, now: number): string => {
    const at = Date.parse(iso);
    const days = Math.round((startOfDay(now) - startOfDay(at)) / DAY_MS);
    if (days === 0) return PROGRESS_COPY.today;
    if (days === 1) return PROGRESS_COPY.yesterday;
    return dayFormat.format(at);
};

export const glyphOf = (merchant: string) => {
    const colon = merchant.indexOf(":");
    const clean = (colon >= 0 ? merchant.slice(colon + 1) : merchant).trim();
    return (clean[0] ?? "?").toUpperCase();
};

const INCOME_SIGN = "+";

const landed = (payment: PaymentResponseDto) =>
    payment.status !== PAYMENT_STATUS.PENDING && payment.status !== PAYMENT_STATUS.FAILED;

const amountOf = (payment: PaymentResponseDto, detail: PaymentDetail | undefined) => {
    if (!detail) return null;
    const value = formatUsdcAmount(detail.usdcMinor);
    return landed(payment) ? `${INCOME_SIGN}${value}` : value;
};

const itemOf = (payment: PaymentResponseDto, index: number, now: number, detail?: PaymentDetail): TransactionItem => {
    const mark = LEG_STATUS_MARKS[payment.status];
    return {
        id: payment.id,
        day: dayLabel(payment.submittedAt, now),
        merchant: mark.label,
        category: PROGRESS_COPY.payment(index + 1),
        time: timeFormat.format(Date.parse(payment.submittedAt)),
        amount: amountOf(payment, detail),
        income: Boolean(detail) && landed(payment),
        pending: payment.status === PAYMENT_STATUS.PENDING,
        reference: payment.signature ?? payment.id,
        account: detail?.account,
    };
};

export const groupTransactions = (items: TransactionItem[], netOf: (items: TransactionItem[]) => string | null = () => null) => {
    const groups: TransactionGroup[] = [];
    for (const item of items) {
        const existing = groups.find((group) => group.day === item.day);
        if (existing) existing.items.push(item);
        else groups.push({ day: item.day, net: null, items: [item] });
    }
    return groups.map((group) => ({ ...group, net: netOf(group.items) }));
};

const detailFromStatus = (payment: PaymentResponseDto): PaymentDetail[] =>
    payment.usdcDeltaMinor && payment.payer
        ? [{ id: payment.id, usdcMinor: payment.usdcDeltaMinor, account: shortAddress(payment.payer) }]
        : [];

export const paymentGroups = (status: StatusResponseDto, now: number, details: PaymentDetail[] = []): TransactionGroup[] => {
    const byId = new Map([...status.payments.flatMap(detailFromStatus), ...details].map((detail) => [detail.id, detail]));
    const received = new Map(
        status.payments.filter(landed).flatMap((payment) => {
            const detail = byId.get(payment.id);
            return detail ? [[payment.id, BigInt(detail.usdcMinor)] as const] : [];
        }),
    );
    const netOf = (items: TransactionItem[]) => {
        const counted = items.filter((item) => received.has(item.id));
        if (!counted.length) return null;
        const total = counted.reduce((sum, item) => sum + (received.get(item.id) ?? BigInt(0)), BigInt(0));
        return `${INCOME_SIGN}${formatUsdcAmount(total.toString())}`;
    };
    return groupTransactions(
        status.payments.map((payment, index) => itemOf(payment, index, now, byId.get(payment.id))),
        netOf,
    );
};
