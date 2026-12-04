import { getKPIChange } from "@/components/patterns/kpi";
import { formatNumber } from "@/lib/format";
import type { SparklineMetric } from "@/lib/types/analytics-sections";

export const describeHistory = (metric: SparklineMetric) => {
    const format = metric.formatter ?? ((value: number) => formatNumber(value));
    const first = metric.history[0];
    const last = metric.history[metric.history.length - 1];
    const direction = last > first ? "Up" : last < first ? "Down" : "Flat";
    return `${metric.label} by day: ${direction} from ${format(first)} to ${format(last)}`;
};

export const daysAgo = (count: number) =>
    Array.from({ length: count }, (_, index) => {
        const ago = count - 1 - index;
        return ago === 0
            ? "Today"
            : ago === 1
              ? "Yesterday"
              : `${ago} days ago`;
    });

export function summarize(metrics: SparklineMetric[], comparison: string) {
    const improved = metrics.filter((metric) => {
        const change = getKPIChange(metric) ?? 0;
        return metric.goodDirection === "down" ? change < 0 : change > 0;
    }).length;
    if (improved === metrics.length)
        return `All ${improved} metrics improved on ${comparison}.`;
    return `${improved} of ${metrics.length} metrics improved on ${comparison}.`;
}
