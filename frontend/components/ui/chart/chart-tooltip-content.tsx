import type { TooltipContentProps } from "recharts";
import type {
    NameType,
    ValueType,
} from "recharts/types/component/DefaultTooltipContent";
import { ChartTooltipFrame } from "@/components/ui/chart/chart-tooltip";
import { ChartTooltipItem } from "@/components/ui/chart/chart-tooltip-item";
import { formatNumber } from "@/lib/format";
import type { ChartValueFormatter } from "@/lib/types/chart";

type ChartTooltipContentProps = Partial<
    Pick<
        TooltipContentProps<ValueType, NameType>,
        "active" | "label" | "payload"
    >
> & {
    formatLabel?: (label: string) => string;
    valueFormatter?: ChartValueFormatter;
};

function ChartTooltipContent({
    active,
    formatLabel,
    label,
    payload,
    valueFormatter = formatNumber,
}: ChartTooltipContentProps) {
    if (!active || !payload || payload.length === 0) return null;

    const heading =
        label !== undefined && label !== "" ? String(label) : undefined;

    return (
        <ChartTooltipFrame>
            {heading && (
                <span className="font-medium">
                    {formatLabel ? formatLabel(heading) : heading}
                </span>
            )}
            {payload.map((item, index) => (
                <ChartTooltipItem
                    key={`${String(item.dataKey ?? item.name)}-${index}`}
                    color={
                        (item.color as string | undefined) ??
                        (item.payload as { fill?: string } | undefined)?.fill ??
                        "var(--color-foreground)"
                    }
                    name={payload.length > 1 ? item.name : undefined}
                    value={valueFormatter(Number(item.value))}
                />
            ))}
        </ChartTooltipFrame>
    );
}

function chartPointLabel(payload: ChartTooltipContentProps["payload"]) {
    const label = (
        payload?.[0]?.payload as { label?: string | number } | undefined
    )?.label;
    return label === undefined ? undefined : String(label);
}

function chartPointTooltip(formatter?: ChartValueFormatter) {
    return function ChartTooltipContentPoint({
        active,
        payload,
    }: ChartTooltipContentProps) {
        return (
            <ChartTooltipContent
                active={active}
                label={chartPointLabel(payload)}
                payload={payload}
                valueFormatter={formatter}
            />
        );
    };
}

export { ChartTooltipContent, chartPointTooltip };
export type { ChartTooltipContentProps };
