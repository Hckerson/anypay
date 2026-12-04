import { DATE_STYLES, type DateStyle } from "@/lib/format/date-styles";
import { dateFormat } from "@/lib/format/intl";
import {
    type DateInput,
    dayIn,
    isCalendarDay,
    toDate,
    zonedParts,
} from "@/lib/format/zone";

export function formatDate(
    date: DateInput,
    style: DateStyle,
    timeZone = "UTC",
) {
    return dateFormat({
        ...DATE_STYLES[style],
        timeZone: isCalendarDay(date) ? "UTC" : timeZone,
    })
        .format(toDate(date))
        .replace(/\u202f/g, " ");
}

export function formatDay(date: DateInput, now?: DateInput, timeZone = "UTC") {
    const zone = isCalendarDay(date) ? "UTC" : timeZone;
    const year = (value: DateInput) => dayIn(toDate(value), zone).slice(0, 4);
    const sameYear = now !== undefined && year(date) === year(now);
    return formatDate(date, sameYear ? "day" : "date", zone);
}

export interface DateRangeOptions {
    joiner?: string;
    timeZone?: string;
    year?: boolean;
}

export function formatDateRange(
    { end, start }: { end: Date; start: Date },
    { joiner = " – ", timeZone = "UTC", year = false }: DateRangeOptions = {},
) {
    const from = zonedParts(start, timeZone);
    const to = zonedParts(end, timeZone);
    if (from.year !== to.year) {
        return `${formatDate(start, "date", timeZone)}${joiner}${formatDate(end, "date", timeZone)}`;
    }
    const first = formatDate(start, "day", timeZone);
    const range =
        from.month !== to.month
            ? `${first}${joiner}${formatDate(end, "day", timeZone)}`
            : from.day !== to.day
              ? `${first}${joiner}${to.day}`
              : first;
    return year ? `${range}, ${to.year}` : range;
}

export function formatTimeRange(
    { end, start }: { end: DateInput; start: DateInput },
    style: "time" | "time-24",
    timeZone = "UTC",
) {
    return `${formatDate(start, style, timeZone)} – ${formatDate(end, style, timeZone)}`;
}
