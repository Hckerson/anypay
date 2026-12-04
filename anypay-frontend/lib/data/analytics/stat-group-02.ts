import type { SparklineMetric } from "@/lib/types/analytics-sections";
import { formatCurrency, formatPercent } from "@/lib/format";

const exampleHistory = (
    end: number,
    slope: number,
    wobble: number,
    phase = 0,
) =>
    Array.from({ length: 14 }, (_, day) =>
        Number(
            (
                end -
                (13 - day) * slope +
                Math.sin(day / 1.3 + phase) * wobble
            ).toFixed(2),
        ),
    );

export const statGroup2ExampleProps = {
    comparison: "the 14 days before",
    metrics: [
        {
            history: exampleHistory(1_910, 22, 140),
            key: "visitors",
            label: "Visitors",
            previous: 21_640,
            value: 24_318,
        },
        {
            changeType: "points" as const,
            formatter: (value: number) => formatPercent(value / 100),
            history: exampleHistory(3.4, 0.03, 0.12, 2),
            key: "conversion",
            label: "Conversion rate",
            previous: 3.1,
            value: 3.4,
        },
        {
            formatter: (value: number) =>
                formatCurrency(value, { precision: "exact" }),
            history: exampleHistory(37.6, 0.18, 0.7, 4),
            key: "aov",
            label: "Avg order value",
            previous: 35.45,
            value: 37.55,
        },
        {
            changeType: "points" as const,
            formatter: (value: number) => formatPercent(value / 100),
            goodDirection: "down" as const,
            history: exampleHistory(40.5, -0.25, 1, 1),
            key: "bounce",
            label: "Bounce rate",
            previous: 44,
            value: 41,
        },
    ] satisfies SparklineMetric[],
    title: "Store performance",
};
