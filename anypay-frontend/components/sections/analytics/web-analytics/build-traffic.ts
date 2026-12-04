import {
    type DateRangePreset,
    getDateRange,
    getPreset,
} from "@/components/patterns/dashboard-header";
import { TRAFFIC_METRICS, trafficSummary } from "@/lib/analytics/constants";
import {
    type DeviceMix,
    trafficPoint,
    trafficTotals,
} from "@/lib/analytics/traffic-model";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";

const DAY = 86_400_000;

export function buildTraffic(
    mix: DeviceMix,
    preset: DateRangePreset,
    today: Date,
) {
    const hourly = preset === "today";
    const length = hourly ? 24 : getPreset(preset).days;
    const range = getDateRange(preset, today);
    const labelAt = (index: number) => {
        if (hourly) return `${String(index).padStart(2, "0")}:00`;
        return formatDate(new Date(range.start.getTime() + index * DAY), "day");
    };
    const series = (shift: number) =>
        Array.from({ length }, (_, index) =>
            trafficPoint(mix, length - 1 - index + shift, hourly),
        );
    const current = series(0);
    const now = trafficTotals(current);
    const before = trafficTotals(series(length));
    const peak = current.reduce(
        (top, item, index) =>
            item.visitors > current[top].visitors ? index : top,
        0,
    );

    return {
        now,
        traffic: {
            summary: trafficSummary(
                hourly,
                labelAt(peak),
                formatNumber(current[peak].visitors),
            ),
            data: current.map((item, index) => ({
                ...item,
                label: labelAt(index),
            })),
            metrics: [
                {
                    key: "visitors",
                    label: TRAFFIC_METRICS.visitors,
                    previous: before.visitors,
                    value: now.visitors,
                },
                {
                    key: "pageviews",
                    label: TRAFFIC_METRICS.pageviews,
                    previous: before.pageviews,
                    value: now.pageviews,
                },
                {
                    changeType: "points" as const,
                    formatter: (value: number) => formatPercent(value / 100),
                    goodDirection: "down" as const,
                    key: "bounceRate",
                    label: TRAFFIC_METRICS.bounceRate,
                    previous: before.bounceRate,
                    value: now.bounceRate,
                },
            ],
        },
    };
}
