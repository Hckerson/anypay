import { chartTextStyle } from "@/components/ui/chart/chart-config";
import { formatNumber } from "@/lib/format";
import type { ChartValueFormatter } from "@/lib/types/chart";

interface ChartBarLabelProps {
    index?: number;
    value?: unknown;
    width?: number | string;
    x?: number | string;
    y?: number | string;
}

function chartBarValueLabel(
    highlightIndex: number | undefined,
    formatter: ChartValueFormatter = formatNumber,
) {
    return function ChartBarValueLabel({
        index,
        value,
        width,
        x,
        y,
    }: ChartBarLabelProps) {
        if (index !== highlightIndex) return null;
        return (
            <text
                x={Number(x) + Number(width) / 2}
                y={Number(y) - 6}
                textAnchor="middle"
                style={chartTextStyle}
                fontWeight={500}
                fill="var(--color-foreground)"
            >
                {formatter(Number(value))}
            </text>
        );
    };
}

export { chartBarValueLabel };
