import { USDC_SYMBOL } from "@/lib/constants";
import type { InvoiceResponseDto } from "@/lib/contract/schemas";

export type FiatCurrency = InvoiceResponseDto["fiatCurrency"];

export const USDC_DECIMALS = 6;

export const FIAT_DECIMALS = 2;

const LOCALE = "en-US";
const USD = "USD";
const INTEGER = /^-?\d+$/;
const TOKEN_PLACES = 6;
const USDC_PLACES = 4;

const grouping = new Intl.NumberFormat(LOCALE);

const symbols = new Map<string, string>();

const symbolOf = (currency: string): string => {
    const known = symbols.get(currency);
    if (known) return known;
    const symbol =
        new Intl.NumberFormat(LOCALE, {
            style: "currency",
            currency,
            currencyDisplay: "narrowSymbol",
        })
            .formatToParts(0)
            .find((part) => part.type === "currency")?.value ?? currency;
    symbols.set(currency, symbol);
    return symbol;
};

const toUnits = (value: string): bigint => {
    if (!INTEGER.test(value)) throw new RangeError(`Not an integer: ${value}`);
    return BigInt(value);
};

const ceilDiv = (numerator: bigint, denominator: bigint): bigint =>
    numerator / denominator +
    (numerator % denominator === BigInt(0) ? BigInt(0) : BigInt(1));

const TEN = BigInt(10);

export const roundUp = (
    units: string,
    decimals: number,
    places: number,
): { negative: boolean; whole: bigint; fraction: string } => {
    const raw = toUnits(units);
    const negative = raw < BigInt(0);
    const magnitude = negative ? -raw : raw;
    const shift = decimals - places;
    const scaled =
        shift >= 0
            ? ceilDiv(magnitude, TEN ** BigInt(shift))
            : magnitude * TEN ** BigInt(-shift);
    const base = TEN ** BigInt(places);
    const fraction = places
        ? (scaled % base).toString().padStart(places, "0")
        : "";
    return { negative, whole: scaled / base, fraction };
};

const compose = (
    units: string,
    decimals: number,
    places: number,
    trim: boolean,
): string => {
    const { negative, whole, fraction } = roundUp(units, decimals, places);
    const shown = trim ? fraction.replace(/0+$/, "") : fraction;
    const sign = negative ? "-" : "";
    const body = grouping.format(whole);
    return shown ? `${sign}${body}.${shown}` : `${sign}${body}`;
};

export const formatFiat = (minor: string, currency: FiatCurrency): string => {
    const amount = compose(minor, FIAT_DECIMALS, FIAT_DECIMALS, false);
    return amount.startsWith("-")
        ? `-${symbolOf(currency)}${amount.slice(1)}`
        : `${symbolOf(currency)}${amount}`;
};

export const formatUsdc = (minor: string): string => {
    const amount = compose(minor, USDC_DECIMALS, FIAT_DECIMALS, false);
    return amount.startsWith("-")
        ? `-${symbolOf(USD)}${amount.slice(1)}`
        : `${symbolOf(USD)}${amount}`;
};

export const usdcNumberOf = (minor: string): string => {
    const { negative, whole, fraction } = roundUp(minor, USDC_DECIMALS, USDC_PLACES);
    const shown = fraction.slice(0, FIAT_DECIMALS) + fraction.slice(FIAT_DECIMALS).replace(/0+$/, "");
    return `${negative ? "-" : ""}${grouping.format(whole)}.${shown}`;
};

export const formatUsdcAmount = (minor: string): string => `${usdcNumberOf(minor)} ${USDC_SYMBOL}`;

export const formatToken = (
    baseUnits: string,
    decimals: number,
    symbol?: string | null,
    places: number = TOKEN_PLACES,
): string => {
    const amount = compose(
        baseUnits,
        decimals,
        Math.min(places, decimals),
        true,
    );
    return symbol ? `${amount} ${symbol}` : amount;
};

export const isZero = (units: string): boolean => toUnits(units) === BigInt(0);

const HUNDRED = BigInt(100);

export const ratioPercent = (
    numeratorMinor: string,
    denominatorMinor: string,
): number => {
    const denominator = toUnits(denominatorMinor);
    if (denominator <= BigInt(0)) return 0;
    const percent = (toUnits(numeratorMinor) * HUNDRED) / denominator;
    if (percent < BigInt(0)) return 0;
    return Number(percent > HUNDRED ? HUNDRED : percent);
};

const DECIMAL_INPUT = /^\d+(\.\d*)?$|^\.\d+$/;
const GROUPING = /[,\s]/g;

export const parseFiat = (input: string, decimals: number = FIAT_DECIMALS): string | null => {
    const cleaned = input.replace(GROUPING, "");
    if (!DECIMAL_INPUT.test(cleaned)) return null;
    const [whole = "", fraction = ""] = cleaned.split(".");
    if (fraction.length > decimals) return null;
    const minor = BigInt(`${whole || "0"}${fraction.padEnd(decimals, "0")}`);
    return minor.toString();
};

export const fiatToUsdcMinor = (fiatMinor: string, fiatDecimals: number, fxRateScaled: string, scale: number): string =>
    ceilDiv(toUnits(fiatMinor) * TEN ** BigInt(USDC_DECIMALS + scale), toUnits(fxRateScaled) * TEN ** BigInt(fiatDecimals)).toString();

export const isWithin = (minor: string, min: string, max: string): boolean => {
    const value = toUnits(minor);
    return value >= toUnits(min) && value <= toUnits(max);
};
