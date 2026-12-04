"use client";

import type { FlowDescribeLink, FlowLayoutNode } from "@/lib/types/flow";
import type { useFlowChart } from "@/components/patterns/flow/use-flow-chart";
import { exitColor } from "@/components/patterns/flow/flow-constants";
import { ChartTooltipFrame, ChartTooltipItem } from "@/components/ui/chart";
import { formatPercent } from "@/lib/format";

interface FlowChartTooltipProps {
    describeLink?: FlowDescribeLink;
    describeNode?: (node: FlowLayoutNode) => string;
    flow: ReturnType<typeof useFlowChart>;
    format: (value: number) => string;
}

function tooltipItem({
    describeLink,
    describeNode,
    flow: { active, byId, links },
}: FlowChartTooltipProps) {
    if (!active) return null;
    if ("link" in active) {
        const link = links[active.link];
        const source = link && byId.get(link.source);
        const target = link && byId.get(link.target);
        if (!link || !source || !target) return null;
        const share = formatPercent(
            source.value > 0 ? link.value / source.value : 0,
            { maximumFractionDigits: 0 },
        );
        return {
            color: target.kind === "exit" ? exitColor : source.color,
            heading: `${source.label} → ${target.label}`,
            name: describeLink
                ? describeLink(link, source, target)
                : `${share} of ${source.label}`,
            value: link.value,
        };
    }
    const node = byId.get(active.node);
    if (!node) return null;
    return {
        color: node.color,
        heading: node.label,
        name: describeNode?.(node),
        value: node.value,
    };
}

export function FlowChartTooltip(props: FlowChartTooltipProps) {
    const item = tooltipItem(props);
    if (!item) return null;
    return (
        <ChartTooltipFrame>
            <span className="font-medium">{item.heading}</span>
            <ChartTooltipItem
                color={item.color}
                name={item.name}
                value={props.format(item.value)}
            />
        </ChartTooltipFrame>
    );
}
