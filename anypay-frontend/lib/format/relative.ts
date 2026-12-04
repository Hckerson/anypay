import { formatDate, formatDay } from "@/lib/format/date";
import { relativeFormat } from "@/lib/format/intl";
import {
    type DateInput,
    dayIn,
    isCalendarDay,
    toDate,
} from "@/lib/format/zone";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function daysBetween(now: DateInput, date: DateInput, timeZone: string) {
    return Math.round(
        (Date.parse(dayIn(date, timeZone)) - Date.parse(dayIn(now, timeZone))) /
            DAY,
    );
}

export function formatRelativeDays(
    days: number,
    style: Intl.RelativeTimeFormatStyle = "long",
) {
    return relativeFormat(style).format(days, "day");
}

export function formatDayHeading(date: DateInput, now: Date, timeZone = "UTC") {
    const days = daysBetween(
        now,
        toDate(date),
        isCalendarDay(date) ? "UTC" : timeZone,
    );
    if (days === 0) return "Today";
    if (days === -1) return "Yesterday";
    if (days === 1) return "Tomorrow";
    return formatDate(date, "weekday-long-day", timeZone);
}

export function formatResetTime(date: DateInput, now: Date, timeZone = "UTC") {
    const time = formatDate(date, "time", timeZone);
    const days = daysBetween(now, date, timeZone);
    if (days <= 0) return `at ${time}`;
    const day = formatDate(date, days < 7 ? "weekday-long" : "day", timeZone);
    return `${day} at ${time}`;
}

export interface RelativeTimeOptions {
    seconds?: boolean;
    style?: Intl.RelativeTimeFormatStyle;
    timeZone?: string;
}

export function formatRelativeTime(
    date: DateInput,
    now: Date,
    {
        seconds = false,
        style = "short",
        timeZone = "UTC",
    }: RelativeTimeOptions = {},
) {
    const instant = toDate(date);
    const difference = instant.getTime() - now.getTime();
    const sign = difference < 0 ? -1 : 1;
    const elapsed = Math.abs(difference);
    const format = relativeFormat(style);
    if (seconds && difference <= 0 && elapsed >= 5000 && elapsed < MINUTE)
        return format.format(-Math.floor(elapsed / 1000), "second");
    if (elapsed < MINUTE)
        return difference <= 0 ? "just now" : format.format(1, "minute");
    if (elapsed < HOUR)
        return format.format(sign * Math.floor(elapsed / MINUTE), "minute");
    if (elapsed < 12 * HOUR)
        return format.format(sign * Math.floor(elapsed / HOUR), "hour");
    const days = daysBetween(now, instant, timeZone);
    if (days === 0) return formatDate(instant, "time", timeZone);
    if (Math.abs(days) < 7) return format.format(days, "day");
    return formatDay(instant, now, timeZone);
}
