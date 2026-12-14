const LOCALE = "en-US";
const USD = "$";
const SMALL_PRICE_DIGITS = 4;
const PRICE_DIGITS = 2;
const PERCENT_DIGITS = 2;

export const PRICE_USD_SCALE = 12;

const MICRO = 1_000_000;

export const scaledToNumber = (scaled: string | null, scale: number = PRICE_USD_SCALE): number =>
    scaled === null ? 0 : Number(BigInt(scaled)) / 10 ** scale;

export const microToNumber = (micro: string): number => Number(BigInt(micro)) / MICRO;

export const fmtPrice = (n: number, prefix: string = USD): string =>
    n >= 1 || n === 0
        ? `${prefix}${n.toLocaleString(LOCALE, { minimumFractionDigits: PRICE_DIGITS, maximumFractionDigits: PRICE_DIGITS })}`
        : `${prefix}${n.toLocaleString(LOCALE, { maximumSignificantDigits: SMALL_PRICE_DIGITS })}`;

export const fmtMoney = (n: number, prefix: string = USD): string => {
    const sign = n < 0 ? "-" : "";
    return `${sign}${prefix}${Math.abs(n).toLocaleString(LOCALE, { minimumFractionDigits: PRICE_DIGITS, maximumFractionDigits: PRICE_DIGITS })}`;
};

export const fmtAmount = (n: number): string =>
    n.toLocaleString(LOCALE, { maximumFractionDigits: n >= 100 ? 0 : 3 });

export const fmtPercent = (n: number): string => `${Math.abs(n).toFixed(PERCENT_DIGITS)}%`;

export const fmtSignedPercent = (n: number): string => `${n >= 0 ? "+" : "-"}${fmtPercent(n)}`;

export const fmtShare = (n: number): string => `${n.toFixed(1)}%`;

export const splitMoney = (n: number): { whole: string; cents: string } => {
    const [whole, cents = "00"] = fmtMoney(n).split(".");
    return { whole, cents };
};

export const initials = (label: string): string => label.slice(0, 2).toUpperCase();

const UTC = "UTC";

const time = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: UTC });
const weekday = new Intl.DateTimeFormat(LOCALE, { weekday: "short", day: "numeric", timeZone: UTC });
const monthDay = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", timeZone: UTC });
const monthYear = new Intl.DateTimeFormat(LOCALE, { month: "short", year: "2-digit", timeZone: UTC });
const fullDay = new Intl.DateTimeFormat(LOCALE, { weekday: "short", month: "short", day: "numeric", timeZone: UTC });
const dayTime = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: UTC });
const dayYear = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", year: "numeric", timeZone: UTC });

const at = (seconds: number) => new Date(seconds * 1000);

export const axisLabel = (range: string, seconds: number): string => {
    if (range === "24H") return time.format(at(seconds));
    if (range === "7D") return weekday.format(at(seconds));
    if (range === "30D") return monthDay.format(at(seconds));
    return monthYear.format(at(seconds)).replace(" ", " '");
};

export const tipLabel = (range: string, seconds: number): string => {
    if (range === "1Y") return `Week of ${dayYear.format(at(seconds))}`;
    if (range === "30D") return fullDay.format(at(seconds));
    return `${dayTime.format(at(seconds))} UTC`;
};
