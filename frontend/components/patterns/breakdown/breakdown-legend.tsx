import { ChartPanelLegend } from "@/components/patterns/chart-panel";
import type { BreakdownSegment } from "@/lib/types/breakdown";

interface BreakdownLegendProps {
    className?: string;
    items: Pick<BreakdownSegment, "color" | "label">[];
}

function BreakdownLegend({ className, items }: BreakdownLegendProps) {
    return <ChartPanelLegend className={className} items={items} />;
}

export { BreakdownLegend };
export type { BreakdownLegendProps };
