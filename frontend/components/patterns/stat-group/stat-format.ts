import { formatNumber, formatPoints, formatSigned } from "@/lib/format";
import type { StatFormatter, StatMetric } from "@/lib/types/stat-group";

const defaultFormatter: StatFormatter = (value) => formatNumber(value);

const formatSignedPoints: StatFormatter = (value) =>
    formatSigned(value, (points) => formatPoints(points));

const formatSignedCount: StatFormatter = (value) => formatSigned(value);

function formatStatValue(metric: Pick<StatMetric, "formatter" | "value">) {
    return (metric.formatter ?? defaultFormatter)(metric.value);
}

const statColumns: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 @md:grid-cols-2",
    3: "grid-cols-1 @lg:grid-cols-3",
    4: "grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4",
    5: "grid-cols-1 @xl:grid-cols-3 @4xl:grid-cols-5",
    6: "grid-cols-1 @lg:grid-cols-3 @4xl:grid-cols-6",
};

function getStatColumns(count: number) {
    return statColumns[count] ?? "grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4";
}

function getStatPlaceholders(count: number): StatMetric[] {
    return Array.from({ length: count }, (_, index) => ({
        key: `placeholder-${index}`,
        label: "",
        value: 0,
    }));
}

export {
    defaultFormatter,
    formatSignedCount,
    formatSignedPoints,
    formatStatValue,
    getStatColumns,
    getStatPlaceholders,
};
