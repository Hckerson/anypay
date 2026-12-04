import type { StatMetric } from "@/lib/types/stat-group";
import { formatPercent } from "@/lib/format";

export const chartPanel2ExampleProps = {
    comparison: "the previous 14 days",
    data: Array.from({ length: 14 }, (_, day) => {
        const weekend = day % 7 > 4;
        const visitors = Math.round(
            1650 + day * 22 + Math.sin(day / 1.6) * 260 - (weekend ? 420 : 0),
        );
        return {
            bounceRate: Math.round(
                44 - day * 0.3 + Math.cos(day / 1.8) * 3 + (weekend ? 4 : 0),
            ),
            label: `Sep ${day + 17}`,
            pageviews: Math.round(visitors * (3.1 + Math.sin(day / 3) * 0.3)),
            visitors,
        };
    }),
    description: "Sep 17 to 30, by day. Pick a metric to chart it.",
    metrics: [
        { key: "visitors", label: "Visitors", previous: 21_635, value: 24_318 },
        {
            key: "pageviews",
            label: "Page views",
            previous: 75_119,
            value: 81_204,
        },
        {
            changeType: "points" as const,
            formatter: (value: number) => formatPercent(value / 100),
            goodDirection: "down" as const,
            key: "bounceRate",
            label: "Bounce rate",
            previous: 44.2,
            value: 41,
        },
    ] satisfies StatMetric[],
    title: "Traffic",
};
