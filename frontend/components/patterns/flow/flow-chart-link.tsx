"use client";

import type { SankeyLinkProps } from "recharts";
import type { FlowColorBy } from "@/lib/types/flow";
import type { useFlowChart } from "@/components/patterns/flow/use-flow-chart";
import {
    COLUMN_DELAY,
    exitColor,
} from "@/components/patterns/flow/flow-constants";

interface FlowChartLinkProps {
    colorBy: FlowColorBy;
    emphasis?: string;
    flow: ReturnType<typeof useFlowChart>;
    shape: SankeyLinkProps;
}

function linkOpacity(
    active: boolean | null,
    highlighted: boolean,
    segment: number,
    emphasis: string | undefined,
    emphasised: boolean,
) {
    if (active !== null) return active ? 0.6 : 0.12;
    if (highlighted) return segment >= 0 ? 0.24 : 0.12;
    if (emphasis === undefined) return 0.32;
    return emphasised ? 0.5 : 0.2;
}

export function FlowChartLink({
    colorBy,
    emphasis,
    flow,
    shape,
}: FlowChartLinkProps) {
    const { active, byId, highlight, highlightKey, links } = flow;
    const link = links[shape.index];
    const source = link && byId.get(link.source);
    const target = link && byId.get(link.target);
    if (
        !link ||
        !source ||
        !target ||
        source.kind === "gap" ||
        target.kind === "gap"
    ) {
        return <path />;
    }
    const segment = flow.segmentOf(link);
    const emphasised =
        emphasis !== undefined &&
        (link.source === emphasis || link.target === emphasis);
    const opacity = linkOpacity(
        active ? flow.isLinkActive(link, shape.index) : null,
        highlight !== undefined,
        segment,
        emphasis,
        emphasised,
    );
    const stroke =
        target.kind === "exit"
            ? exitColor
            : colorBy === "target"
              ? target.color
              : source.color;
    const width = Math.max(1, shape.linkWidth);
    const curve = (offset: number) =>
        `M${shape.sourceX},${shape.sourceY + offset} C${shape.sourceControlX},${shape.sourceY + offset} ${shape.targetControlX},${shape.targetY + offset} ${shape.targetX},${shape.targetY + offset}`;
    const bandWidth =
        highlight && segment >= 0 && link.value > 0
            ? Math.min(
                  width,
                  Math.max(2, (width * highlight.value) / link.value),
              )
            : 0;
    return (
        <g>
            <path
                data-flow-draw=""
                d={curve(0)}
                fill="none"
                pathLength={1}
                stroke={stroke}
                strokeOpacity={target.kind === "exit" ? opacity * 0.6 : opacity}
                strokeWidth={width}
                className="transition-[stroke-opacity] duration-(--durations-normal) ease-(--timing-functions-out)"
                style={{ animationDelay: `${source.column * COLUMN_DELAY}ms` }}
            />
            {bandWidth > 0 && (
                <path
                    key={highlightKey}
                    data-flow-draw="band"
                    d={curve((bandWidth - width) / 2)}
                    fill="none"
                    pathLength={1}
                    stroke={stroke}
                    strokeOpacity={target.kind === "exit" ? 0.5 : 0.8}
                    strokeWidth={bandWidth}
                    className="pointer-events-none"
                    style={{ animationDelay: `${segment * COLUMN_DELAY}ms` }}
                />
            )}
        </g>
    );
}
