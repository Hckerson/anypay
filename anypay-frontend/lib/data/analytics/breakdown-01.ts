import type { BreakdownSegment } from "@/lib/types/breakdown";
import { formatCurrency } from "@/lib/format";

export const breakdown1Example = {
    description: "Monthly recurring revenue, split by plan.",
    formatter: (value: number) => formatCurrency(value),
    other: { label: "Add-ons", value: 2_930 },
    segments: [
        { color: "var(--color-chart-2)", label: "Enterprise", value: 28_400 },
        { color: "var(--color-chart-3)", label: "Pro", value: 19_750 },
        { color: "var(--color-chart-4)", label: "Starter", value: 8_320 },
    ] satisfies BreakdownSegment[],
    title: "Revenue by plan",
};
