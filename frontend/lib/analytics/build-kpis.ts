import { KPI_LABELS } from "@/lib/analytics/constants";
import { getPreset } from "@/lib/analytics/date-range";
import {
    type DeviceMix,
    type TrafficPoint,
    trafficPoint,
    trafficTotals,
} from "@/lib/analytics/traffic-model";
import { visitorsAt } from "@/lib/data/analytics/web-analytics/traffic";
import { formatDate } from "@/lib/format";
import type { DateRangePreset } from "@/lib/types/dashboard-header";
import type { KpiSeries } from "@/lib/types/web-analytics";

const DAY = 86_400_000;
const HOURS = 24;

interface KpiWindow {
    labels: string[];
    signUps: number[];
    traffic: TrafficPoint[];
}

const sum = (values: number[]) => values.reduce((acc, value) => acc + value, 0);

const rate = (part: number, whole: number) =>
    Number(((part / (whole || 1)) * 100).toFixed(2));

const signUpsAt = (signUps: number[], offset: number) =>
    signUps[signUps.length - 1 - offset] ?? 0;

const dailyWindow = (
    mix: DeviceMix,
    signUps: number[],
    today: Date,
    end: number,
    days: number,
): KpiWindow => {
    const offsets = Array.from(
        { length: days },
        (_, index) => end + days - 1 - index,
    );
    return {
        labels: offsets.map((offset) =>
            formatDate(new Date(today.getTime() - offset * DAY), "day"),
        ),
        signUps: offsets.map((offset) =>
            Math.round(signUpsAt(signUps, offset) * mix.share),
        ),
        traffic: offsets.map((offset) => trafficPoint(mix, offset, false)),
    };
};

const hourlyWindow = (
    mix: DeviceMix,
    signUps: number[],
    day: number,
): KpiWindow => {
    const scale = visitorsAt(day, false) / visitorsAt(0, false);
    const dayRate = signUpsAt(signUps, day) / visitorsAt(day, false);
    const traffic = Array.from({ length: HOURS }, (_, index) => {
        const point = trafficPoint(mix, HOURS - 1 - index, true);
        return {
            ...point,
            pageviews: Math.round(point.pageviews * scale),
            visitors: Math.round(point.visitors * scale),
        };
    });
    return {
        labels: traffic.map((_, hour) => `${String(hour).padStart(2, "0")}:00`),
        signUps: traffic.map((point) => Math.round(point.visitors * dayRate)),
        traffic,
    };
};

const toKpis = (now: KpiWindow, before: KpiWindow): KpiSeries[] => {
    const [totals, totalsBefore] = [
        trafficTotals(now.traffic),
        trafficTotals(before.traffic),
    ];
    const visitors = (window: KpiWindow) =>
        window.traffic.map((point) => point.visitors);
    const conversion = (window: KpiWindow) =>
        window.signUps.map((value, index) =>
            rate(value, window.traffic[index].visitors),
        );
    const bounce = (window: KpiWindow) =>
        window.traffic.map((point) => point.bounceRate);
    const series: Omit<KpiSeries, "labels">[] = [
        {
            history: visitors(now),
            key: "visitors",
            label: KPI_LABELS.visitors,
            previous: totalsBefore.visitors,
            previousHistory: visitors(before),
            value: totals.visitors,
        },
        {
            history: now.signUps,
            key: "signUps",
            label: KPI_LABELS.signUps,
            previous: sum(before.signUps),
            previousHistory: before.signUps,
            value: sum(now.signUps),
        },
        {
            changeType: "points",
            history: conversion(now),
            key: "conversion",
            label: KPI_LABELS.conversion,
            previous: rate(sum(before.signUps), totalsBefore.visitors),
            previousHistory: conversion(before),
            value: rate(sum(now.signUps), totals.visitors),
        },
        {
            changeType: "points",
            goodDirection: "down",
            history: bounce(now),
            key: "bounceRate",
            label: KPI_LABELS.bounceRate,
            previous: totalsBefore.bounceRate,
            previousHistory: bounce(before),
            value: totals.bounceRate,
        },
    ];
    return series.map((metric) => ({ ...metric, labels: now.labels }));
};

export function buildKpis(
    mix: DeviceMix,
    preset: DateRangePreset,
    today: Date,
    signUps: number[],
) {
    if (preset === "today" || preset === "24h")
        return toKpis(
            hourlyWindow(mix, signUps, 0),
            hourlyWindow(mix, signUps, 1),
        );
    const days = getPreset(preset).days;
    return toKpis(
        dailyWindow(mix, signUps, today, 0, days),
        dailyWindow(mix, signUps, today, days, days),
    );
}
