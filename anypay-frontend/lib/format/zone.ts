import { dateFormat, pad } from "@/lib/format/intl";

export type DateInput = Date | number | string;

export const isCalendarDay = (date: DateInput): date is string =>
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);

export function toDate(date: DateInput) {
    if (date instanceof Date) return date;
    if (typeof date === "number") return new Date(date);
    return new Date(isCalendarDay(date) ? `${date}T00:00:00Z` : date);
}

export interface ZonedParts {
    day: number;
    hour: number;
    minute: number;
    month: number;
    second: number;
    year: number;
}

export function zonedParts(date: DateInput, timeZone: string): ZonedParts {
    const parts = dateFormat({
        day: "numeric",
        hour: "numeric",
        hourCycle: "h23",
        minute: "numeric",
        month: "numeric",
        second: "numeric",
        timeZone: isCalendarDay(date) ? "UTC" : timeZone,
        year: "numeric",
    }).formatToParts(toDate(date));
    const part = (type: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find((candidate) => candidate.type === type)?.value);
    return {
        day: part("day"),
        hour: part("hour"),
        minute: part("minute"),
        month: part("month"),
        second: part("second"),
        year: part("year"),
    };
}

export function dayIn(date: DateInput, timeZone: string) {
    const { day, month, year } = zonedParts(date, timeZone);
    return `${year}-${pad(month)}-${pad(day)}`;
}

export function resolveTimeZone(timeZone?: string) {
    try {
        return dateFormat(
            timeZone === undefined ? {} : { timeZone },
        ).resolvedOptions().timeZone;
    } catch {
        return null;
    }
}

export type HourCycle = "h12" | "h23";

export function resolveHourCycle(locale?: string): HourCycle {
    const cycle = new Intl.DateTimeFormat(locale, {
        hour: "numeric",
    }).resolvedOptions().hourCycle;
    return cycle === "h11" || cycle === "h12" ? "h12" : "h23";
}

export function isTimeZone(timeZone: string) {
    return resolveTimeZone(timeZone) !== null;
}

export function formatTimeZoneOffset(date: DateInput, timeZone: string) {
    const offset = dateFormat({ timeZone, timeZoneName: "shortOffset" })
        .formatToParts(toDate(date))
        .find((part) => part.type === "timeZoneName")?.value;
    return !offset || offset === "GMT+0" ? "GMT" : offset;
}
