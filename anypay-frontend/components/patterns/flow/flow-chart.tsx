"use client";

import { useRef } from "react";
import { ResponsiveContainer, Sankey, Tooltip } from "recharts";
import type {
    FlowColorBy,
    FlowDescribeLink,
    FlowHighlight,
    FlowLayoutNode,
    FlowLink,
    FlowNode,
} from "@/lib/types/flow";
import { useBlockState } from "@/components/patterns/block-state";
import { ChartPlaceholder } from "@/components/ui/chart";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils/cn";
import { useFlowChart } from "@/components/patterns/flow/use-flow-chart";
import { flowPointer } from "@/components/patterns/flow/flow-pointer";
import { FlowChartLink } from "@/components/patterns/flow/flow-chart-link";
import { FlowChartNode } from "@/components/patterns/flow/flow-chart-node";
import { FlowChartTooltip } from "@/components/patterns/flow/flow-chart-tooltip";
import {
    NODE_WIDTH,
    flowStyles,
} from "@/components/patterns/flow/flow-constants";

export interface FlowChartProps {
    className?: string;
    colorBy?: FlowColorBy;
    describeLink?: FlowDescribeLink;
    describeNode?: (node: FlowLayoutNode) => string;
    emphasis?: string;
    format?: (value: number) => string;
    height?: number;
    highlight?: FlowHighlight;
    label?: string;
    lastLabels?: "inside" | "outside";
    links: FlowLink[];
    minWidth?: string;
    nodes: FlowNode[];
    onNodeSelect?: (node: FlowLayoutNode) => void;
}

export function FlowChart({
    className,
    colorBy = "source",
    describeLink,
    describeNode,
    emphasis,
    format = (value) => formatNumber(value),
    height = 280,
    highlight,
    label = "Flow",
    lastLabels = "inside",
    links,
    minWidth,
    nodes,
    onNodeSelect,
}: FlowChartProps) {
    const chart = useRef<HTMLDivElement>(null);
    const flow = useFlowChart({
        chart,
        colorBy,
        highlight,
        lastLabels,
        links,
        nodes,
    });
    const state = useBlockState();
    if (state)
        return <ChartPlaceholder className={className} height={height} />;
    return (
        <div
            role={minWidth ? "region" : undefined}
            aria-label={minWidth ? label : undefined}
            tabIndex={minWidth ? 0 : undefined}
            className={cn(
                minWidth &&
                    "focus-visible:ring-ring/50 -my-1 [scrollbar-width:thin] overflow-x-auto rounded-sm py-1 outline-none focus-visible:ring-3",
                className,
            )}
        >
            <style href="dashboardblocks-flow" precedence="default">
                {flowStyles}
            </style>
            <div
                ref={chart}
                role={onNodeSelect ? "group" : "img"}
                aria-label={
                    onNodeSelect
                        ? `${label}. Use the arrow keys to move between steps.`
                        : label
                }
                style={{ height, minWidth }}
            >
                <div
                    key={flow.drawKey}
                    data-flow-drawing={flow.drawing ? "" : undefined}
                    className="h-full [&_.recharts-surface]:overflow-visible"
                    onPointerLeave={() => flow.setActive(null)}
                    style={{ width: flow.width }}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <Sankey
                            accessibilityLayer={false}
                            align="left"
                            data={flow.data}
                            iterations={32}
                            link={(shape) => (
                                <FlowChartLink
                                    colorBy={colorBy}
                                    emphasis={emphasis}
                                    flow={flow}
                                    shape={shape}
                                />
                            )}
                            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                            node={(shape) => (
                                <FlowChartNode
                                    flow={flow}
                                    format={format}
                                    lastLabels={lastLabels}
                                    onNodeSelect={onNodeSelect}
                                    shape={shape}
                                />
                            )}
                            nodePadding={12}
                            nodeWidth={NODE_WIDTH}
                            onMouseEnter={flowPointer(flow, height)}
                            sort={false}
                        >
                            <Tooltip
                                active={flow.active !== null}
                                position={flow.tooltipPosition}
                                content={() => (
                                    <FlowChartTooltip
                                        describeLink={describeLink}
                                        describeNode={describeNode}
                                        flow={flow}
                                        format={format}
                                    />
                                )}
                            />
                        </Sankey>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
