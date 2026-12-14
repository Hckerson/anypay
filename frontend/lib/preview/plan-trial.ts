import { INVOICE_COPY } from "@/lib/invoice/constants";
import { type FiatCurrency, formatFiat, isWithin, parseFiat } from "@/lib/money";
import type { InvoiceLimit } from "@/lib/validations/invoice";

export const amountError = (input: string, currency: FiatCurrency, limit: InvoiceLimit | null): string | undefined => {
    if (!input.trim()) return INVOICE_COPY.amountRequired;
    const minor = parseFiat(input);
    if (!minor || minor === "0") return INVOICE_COPY.amountInvalid;
    if (!limit || isWithin(minor, limit.minMinor, limit.maxMinor)) return undefined;
    return BigInt(minor) < BigInt(limit.minMinor)
        ? INVOICE_COPY.belowMin(formatFiat(limit.minMinor, currency))
        : INVOICE_COPY.aboveMax(formatFiat(limit.maxMinor, currency));
};
