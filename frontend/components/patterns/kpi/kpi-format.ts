import {
    formatCompact,
    formatCurrency,
    formatNumber,
    formatPercent,
} from "@/lib/format";
import type { KPIChangeInput, KPIFormat, KPIFormatter } from "@/lib/types/kpi";

const kpiFormats: Record<KPIFormat, KPIFormatter> = {
    compact: formatCompact,
    currency: (value) => formatCurrency(value),
    "currency-compact": (value) => formatCurrency(value, { compact: true }),
    number: (value) => formatNumber(value),
    percent: (value) =>
        formatPercent(value / 100, { maximumFractionDigits: 2 }),
};

function getKPIFormatter(
    format: KPIFormat | KPIFormatter = "number",
): KPIFormatter {
    return typeof format === "function" ? format : kpiFormats[format];
}

const round = (value: number) => Math.round(value * 10) / 10 + 0;

function getKPIChange({
    changeType = "percent",
    previous,
    value,
}: KPIChangeInput) {
    if (previous === undefined || value === undefined) return undefined;
    if (changeType === "points" || changeType === "count")
        return round(value - previous);
    if (previous === 0) return value === 0 ? 0 : undefined;
    return round(((value - previous) / Math.abs(previous)) * 100);
}

function describeSeries(
    title: string,
    points: { label: string; value: number }[],
    format?: KPIFormat | KPIFormatter,
) {
    if (points.length < 2) return title;
    const formatter = getKPIFormatter(format);
    const first = points[0];
    const last = points[points.length - 1];
    const peak = points.reduce((max, point) =>
        point.value > max.value ? point : max,
    );
    return `${title}: from ${formatter(first.value)} on ${first.label} to ${formatter(last.value)} on ${last.label}, highest ${formatter(peak.value)} on ${peak.label}`;
}

export { describeSeries, getKPIChange, getKPIFormatter, kpiFormats };
