import { numberFormat } from "@/lib/format/intl";

export type CurrencyPrecision = "whole" | "exact" | "fine";

export interface CurrencyOptions {
    compact?: boolean;
    significant?: number;
    currency?: string;
    precision?: CurrencyPrecision;
}

export function getCurrencyDigits(currency = "USD") {
    return (
        numberFormat({ currency, style: "currency" }).resolvedOptions()
            .maximumFractionDigits ?? 2
    );
}

export function toMinorUnits(value: number, currency = "USD") {
    const scale = 10 ** getCurrencyDigits(currency);
    return Math.sign(value) * Math.round(Math.abs(value) * scale + 1e-6);
}

export function getCurrencySymbol(currency = "USD") {
    return (
        numberFormat({
            currency,
            currencyDisplay: "narrowSymbol",
            style: "currency",
        })
            .formatToParts(0)
            .find((part) => part.type === "currency")?.value ?? currency
    );
}

function currencyDigits(
    value: number,
    currency: string,
    precision: CurrencyPrecision,
) {
    if (precision === "whole") return 0;
    const digits = getCurrencyDigits(currency);
    const rounded = Math.abs(Number(value.toPrecision(2)));
    if (precision === "exact" || rounded === 0 || rounded >= 1) return digits;
    return Math.max(digits, 1 - Math.floor(Math.log10(rounded)));
}

export function formatCurrency(value: number, options: CurrencyOptions = {}) {
    const {
        compact = false,
        currency = "USD",
        precision = "whole",
        significant,
    } = options;
    if (compact) {
        return numberFormat({
            currency,
            notation: "compact",
            style: "currency",
            ...(significant
                ? { maximumSignificantDigits: significant }
                : { maximumFractionDigits: 1, minimumFractionDigits: 0 }),
        }).format(value);
    }
    const digits = currencyDigits(value, currency, precision);
    return numberFormat({
        currency,
        maximumFractionDigits: digits,
        minimumFractionDigits: digits,
        style: "currency",
    }).format(value);
}
