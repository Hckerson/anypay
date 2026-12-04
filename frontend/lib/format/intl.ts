export const LOCALE = "en-US";
export const MINUS = "−";

const cache = new Map<string, Intl.NumberFormat>();

export function numberFormat(options: Intl.NumberFormatOptions) {
    const key = JSON.stringify(options);
    let format = cache.get(key);
    if (!format) {
        format = new Intl.NumberFormat(LOCALE, options);
        cache.set(key, format);
    }
    return format;
}

const dateCache = new Map<string, Intl.DateTimeFormat>();

export function dateFormat(options: Intl.DateTimeFormatOptions) {
    const key = JSON.stringify(options);
    let format = dateCache.get(key);
    if (!format) {
        format = new Intl.DateTimeFormat(LOCALE, options);
        dateCache.set(key, format);
    }
    return format;
}

const relativeCache = new Map<string, Intl.RelativeTimeFormat>();

export function relativeFormat(style: Intl.RelativeTimeFormatStyle) {
    let format = relativeCache.get(style);
    if (!format) {
        format = new Intl.RelativeTimeFormat(LOCALE, {
            numeric: "auto",
            style,
        });
        relativeCache.set(style, format);
    }
    return format;
}

export const pad = (value: number) => String(value).padStart(2, "0");
