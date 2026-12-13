import type { StatsPeriod } from "@/lib/types/stats";

export const STATS_PERIODS = ["day", "month", "year"] as const satisfies readonly StatsPeriod[];

export const DEFAULT_STATS_PERIOD: StatsPeriod = "day";

export const STATS_PERIOD_PARAM = "period";

export const STATS_LOCALE = "en-US";

export const STATS_TIME_ZONE = "UTC";

export const SERIES_LENGTH: Record<StatsPeriod, number> = { day: 7, month: 12, year: 5 };

const PERIOD_TAB: Record<StatsPeriod, string> = { day: "7D", month: "12M", year: "5Y" };

const PERIOD_NAME: Record<StatsPeriod, string> = { day: "Last 7 days", month: "Last 12 months", year: "Last 5 years" };

export const STATS_COPY = {
    title: "Sign-ups",
    metaDescription: "How many people signed up to AnyPay, by day, month and year.",
    periodGroup: "Period",
    tab: PERIOD_TAB,
    tabName: PERIOD_NAME,
    tabLabel: (period: StatsPeriod) => `${PERIOD_TAB[period]} (${PERIOD_NAME[period]})`,
    caption: {
        day: "Today vs yesterday",
        month: "This month vs last month",
        year: "This year vs last year",
    },
    versus: (current: string, previous: string) => `${current} vs ${previous}`,
    chartLabel: (title: string) => `${title} chart. Use the arrow keys to inspect points.`,
    showTable: "Show as table",
    tableCaption: {
        day: "Sign-ups per day, last 7 days (UTC)",
        month: "Sign-ups per month, last 12 months (UTC)",
        year: "Sign-ups per year, last 5 years (UTC)",
    },
    bucket: { day: "Day", month: "Month", year: "Year" },
    totalColumn: "Total",
    allZero: {
        day: "No sign-ups in the last 7 days.",
        month: "No sign-ups in the last 12 months.",
        year: "No sign-ups in the last 5 years.",
    },
    sampleSplit: "Split by source is sample data.",
    statement: (count: string, when: string) => `${count} sign-ups ${when}`,
    change: (up: boolean, percent: string, than: string) => `${up ? "up" : "down"} ${percent} vs ${than}`,
    trend: (from: string, to: string, first: string, last: string, peak: string, peakLabel: string) =>
        `From ${from} to ${to}, sign-ups went from ${first} to ${last}. Highest: ${peakLabel}, ${peak}.`,
    errorTitle: "We couldn't load sign-ups",
} as const;
