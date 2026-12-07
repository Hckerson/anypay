import { Prisma } from '../../../../generated/prisma/client';
import { FIAT_DECIMALS } from '../../../common/enums/money';
import { PAYABLE_INTENT_STATUSES } from '../../../common/enums/checkout';
import { formatFiat, shortAddress } from '../../../lib/fiat';

export const summarySelect = {
    id: true,
    network: true,
    status: true,
    fiatCurrency: true,
    fiatMinor: true,
    usdcTargetMinor: true,
    usdcReceivedMinor: true,
    destination: true,
    note: true,
} as const satisfies Prisma.PaymentIntentSelect;

export type InvoiceSummary = Prisma.PaymentIntentGetPayload<{
    select: typeof summarySelect;
}>;

export const amountText = (i: InvoiceSummary): string =>
    formatFiat(i.fiatMinor, i.fiatCurrency, FIAT_DECIMALS[i.fiatCurrency]);

/** "Pay ₦25,000.00 to 7xKX…sgAs for "Jollof x2"" (BR-12: no jargon). */
export const describeInvoice = (i: InvoiceSummary): string =>
    `Pay ${amountText(i)} to ${shortAddress(i.destination)}${i.note ? ` for "${i.note}"` : ''}. Pick a token; the merchant receives USDC.`;

export const isPayable = (i: InvoiceSummary): boolean =>
    PAYABLE_INTENT_STATUSES.includes(i.status) &&
    i.usdcTargetMinor > i.usdcReceivedMinor;
