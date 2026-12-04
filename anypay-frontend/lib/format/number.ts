import { LOCALE, MINUS, numberFormat } from "@/lib/format/intl";

export interface FormatOptions {
    maximumFractionDigits?: number;
    minimumFractionDigits?: number;
}

export function formatNumber(value: number, options: FormatOptions = {}) {
    return numberFormat({ maximumFractionDigits: 1, ...options }).format(value);
}

export function formatCount(value: number) {
    const rounded = Math.round(value);
    const text = numberFormat({ maximumFractionDigits: 0 }).format(
        Math.abs(rounded),
    );
    return rounded < 0 ? `${MINUS}${text}` : text;
}

export function formatCompact(value: number) {
    return numberFormat({
        maximumFractionDigits: 1,
        notation: "compact",
    }).format(value);
}

const ordinalRules = new Intl.PluralRules(LOCALE, { type: "ordinal" });
const ordinalSuffixes: Record<Intl.LDMLPluralRule, string> = {
    few: "rd",
    many: "th",
    one: "st",
    other: "th",
    two: "nd",
    zero: "th",
};

export function formatOrdinal(value: number) {
    return `${formatNumber(value, { maximumFractionDigits: 0 })}${ordinalSuffixes[ordinalRules.select(value)]}`;
}

const listFormat = new Intl.ListFormat(LOCALE, {
    style: "long",
    type: "conjunction",
});
const orListFormat = new Intl.ListFormat(LOCALE, {
    style: "long",
    type: "disjunction",
});

export function formatList(items: string[], joiner: "and" | "or" = "and") {
    return (joiner === "or" ? orListFormat : listFormat).format(items);
}

export function formatPercent(ratio: number, options: FormatOptions = {}) {
    return numberFormat({
        maximumFractionDigits: 1,
        style: "percent",
        ...options,
    }).format(ratio);
}

export function formatShare(ratio: number) {
    if (ratio > 0 && ratio < 0.001) return `<${formatPercent(0.001)}`;
    return formatPercent(ratio, {
        maximumFractionDigits: ratio > 0.99 && ratio < 1 ? 2 : 1,
    });
}

export function formatSigned(
    value: number,
    format: (value: number) => string = formatNumber,
) {
    if (value === 0) return format(0);
    return `${value > 0 ? "+" : MINUS}${format(Math.abs(value))}`;
}

export function formatPoints(value: number, options: FormatOptions = {}) {
    const text = formatNumber(value, options);
    return `${text} ${Math.abs(value) === 1 ? "pt" : "pts"}`;
}

export function joinDetails(...parts: (string | false | null | undefined)[]) {
    return parts.filter(Boolean).join(" · ");
}
