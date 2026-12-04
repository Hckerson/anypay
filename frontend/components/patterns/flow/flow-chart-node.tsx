"use client";

import type { KeyboardEvent } from "react";
import type { SankeyNodeProps } from "recharts";
import type { FlowLayoutNode } from "@/lib/types/flow";
import type { useFlowChart } from "@/components/patterns/flow/use-flow-chart";
import {
    COLUMN_DELAY,
    LABEL_GAP,
    TWO_LINE_LABEL_HEIGHT,
} from "@/components/patterns/flow/flow-constants";
import { cn } from "@/lib/utils/cn";

interface FlowChartNodeProps {
    flow: ReturnType<typeof useFlowChart>;
    format: (value: number) => string;
    lastLabels: "inside" | "outside";
    onNodeSelect?: (node: FlowLayoutNode) => void;
    shape: SankeyNodeProps;
}

export function FlowChartNode({
    flow,
    format,
    lastLabels,
    onNodeSelect,
    shape,
}: FlowChartNodeProps) {
    const { active, byId, highlight, lastColumn, lit } = flow;
    const node = byId.get(String((shape.payload as { id?: string }).id));
    if (!node || node.kind === "gap") return <g />;
    const last =
        lastLabels === "inside" && node.column === lastColumn && lastColumn > 0;
    const dimmed = active !== null && !flow.isNodeActive(node);
    const faded = !dimmed && highlight !== undefined && !lit.has(node.id);
    const textX = last
        ? shape.x - LABEL_GAP
        : shape.x + shape.width + LABEL_GAP;
    const centre = shape.y + shape.height / 2;
    const twoLines = shape.height > TWO_LINE_LABEL_HEIGHT;
    const select = onNodeSelect
        ? {
              "aria-label": `${node.label} ${format(node.value)}`,
              "aria-pressed": lit.has(node.id),
              "data-flow-node": node.id,
              onClick: () => {
                  flow.setCursor(node.id);
                  onNodeSelect(node);
              },
              onFocus: () => flow.setCursor(node.id),
              onKeyDown: (event: KeyboardEvent) => {
                  if (event.key.startsWith("Arrow")) {
                      event.preventDefault();
                      flow.moveFocus(node, event.key);
                      return;
                  }
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  onNodeSelect(node);
              },
              role: "button",
              tabIndex: node.id === flow.roving?.id ? 0 : -1,
          }
        : {};
    return (
        <g
            {...select}
            data-flow-fade=""
            className={cn(
                "group/flow-node focus-visible:outline-ring transition-opacity duration-(--durations-normal) ease-(--timing-functions-out) outline-none focus-visible:outline-2 focus-visible:outline-offset-2",
                onNodeSelect && "cursor-pointer",
            )}
            opacity={dimmed ? 0.45 : 1}
            style={{ animationDelay: `${node.column * COLUMN_DELAY}ms` }}
        >
            <rect
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={Math.max(1, shape.height)}
                rx={2}
                fill={node.color}
                opacity={faded ? 0.35 : 1}
                className="transition-opacity duration-(--durations-normal) ease-(--timing-functions-out)"
            />
            <foreignObject
                x={textX}
                y={centre}
                width={1}
                height={1}
                overflow="visible"
            >
                <span
                    className={cn(
                        "bg-background absolute top-0 -translate-y-1/2 rounded-sm px-1 text-xs leading-tight whitespace-nowrap",
                        last ? "right-0 -mr-1 text-end" : "left-0 -ml-1",
                        onNodeSelect &&
                            "group-focus-visible/flow-node:ring-ring group-focus-visible/flow-node:ring-2",
                    )}
                >
                    <span
                        className={
                            faded
                                ? "text-muted-foreground"
                                : "text-foreground font-medium"
                        }
                    >
                        {node.label}
                    </span>{" "}
                    <span
                        className={cn(
                            "text-muted-foreground tabular-nums",
                            twoLines && "block",
                        )}
                    >
                        {format(node.value)}
                    </span>
                </span>
            </foreignObject>
        </g>
    );
}
