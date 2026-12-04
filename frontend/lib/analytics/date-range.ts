import type {
    DateRange,
    DateRangePreset,
    Filter,
} from "@/lib/types/dashboard-header";

export const DATE_RANGE_PRESETS: {
    days: number;
    label: string;
    value: DateRangePreset;
}[] = [
    { days: 1, label: "Last 24 hours", value: "24h" },
    { days: 1, label: "Today", value: "today" },
    { days: 7, label: "Last 7 days", value: "7d" },
    { days: 30, label: "Last 30 days", value: "30d" },
    { days: 90, label: "Last 90 days", value: "90d" },
];

const DAY = 86_400_000;

export const DEFAULT_PRESETS: DateRangePreset[] = ["today", "7d", "30d", "90d"];

export const ALL_OPTIONS = "__all__";

export function getPreset(preset: DateRangePreset) {
    return (
        DATE_RANGE_PRESETS.find((item) => item.value === preset) ??
        DATE_RANGE_PRESETS[0]
    );
}

export function getDateRange(preset: DateRangePreset, today: Date): DateRange {
    const days = preset === "24h" ? 2 : getPreset(preset).days;
    return { end: today, start: new Date(today.getTime() - (days - 1) * DAY) };
}

export function getPreviousRange(range: DateRange): DateRange {
    const length = range.end.getTime() - range.start.getTime();
    const end = new Date(range.start.getTime() - DAY);
    return { end, start: new Date(end.getTime() - length) };
}

export const isSameFilter = (a: Filter, b: Filter) =>
    a.field === b.field && a.value === b.value;
