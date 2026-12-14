import { DEFAULT_STATS_PERIOD, STATS_LOCALE, STATS_PERIODS, STATS_TIME_ZONE } from "@/lib/stats/constants";
import type { StatsPeriod } from "@/lib/types/stats";

const KEY_LENGTH: Record<StatsPeriod, number> = { day: 10, month: 7, year: 4 };

export const isStatsPeriod = (value: unknown): value is StatsPeriod =>
    typeof value === "string" && (STATS_PERIODS as readonly string[]).includes(value);

export const parsePeriod = (value: string | string[] | undefined): StatsPeriod => {
    const first = Array.isArray(value) ? value[0] : value;
    return isStatsPeriod(first) ? first : DEFAULT_STATS_PERIOD;
};

export const shiftStart = (period: StatsPeriod, start: Date, steps: number): Date =>
    new Date(
        Date.UTC(
            start.getUTCFullYear() + (period === "year" ? steps : 0),
            start.getUTCMonth() + (period === "month" ? steps : 0),
            start.getUTCDate() + (period === "day" ? steps : 0),
        ),
    );

export const startOfPeriod = (period: StatsPeriod, date: Date): Date =>
    new Date(
        Date.UTC(
            date.getUTCFullYear(),
            period === "year" ? 0 : date.getUTCMonth(),
            period === "day" ? date.getUTCDate() : 1,
        ),
    );

export const periodKey = (period: StatsPeriod, date: Date): string => date.toISOString().slice(0, KEY_LENGTH[period]);

export const keyStart = (period: StatsPeriod, key: string): Date => {
    const [year, month = 1, day = 1] = key.split("-").map(Number);
    return startOfPeriod(period, new Date(Date.UTC(year, month - 1, day)));
};

export const seriesKeys = (period: StatsPeriod, length: number, now: Date): string[] => {
    const current = startOfPeriod(period, now);
    return Array.from({ length }, (_, index) => periodKey(period, shiftStart(period, current, index - length + 1)));
};

export const previousKey = (period: StatsPeriod, key: string): string =>
    periodKey(period, shiftStart(period, keyStart(period, key), -1));

export const dateParam = (period: StatsPeriod, key: string): string => keyStart(period, key).toISOString().slice(0, 10);

const SHORT: Record<StatsPeriod, Intl.DateTimeFormatOptions> = {
    day: { month: "short", day: "numeric" },
    month: { month: "short" },
    year: { year: "numeric" },
};

const LONG: Record<StatsPeriod, Intl.DateTimeFormatOptions> = {
    day: { month: "short", day: "numeric", year: "numeric" },
    month: { month: "short", year: "numeric" },
    year: { year: "numeric" },
};

const format = (period: StatsPeriod, key: string, options: Intl.DateTimeFormatOptions) =>
    keyStart(period, key).toLocaleDateString(STATS_LOCALE, { ...options, timeZone: STATS_TIME_ZONE });

export const shortLabel = (period: StatsPeriod, key: string) => format(period, key, SHORT[period]);

export const longLabel = (period: StatsPeriod, key: string) => format(period, key, LONG[period]);

export const whenPhrase = (period: StatsPeriod, key: string) =>
    period === "day"
        ? `on ${format(period, key, LONG.day)}`
        : `in ${format(period, key, period === "month" ? { month: "long", year: "numeric" } : LONG.year)}`;
