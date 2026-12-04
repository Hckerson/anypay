import { type RefObject, useEffect, useState } from "react";
import type {
    FlowActive,
    FlowColorBy,
    FlowHighlight,
    FlowLayoutNode,
    FlowLink,
    FlowNode,
} from "@/lib/types/flow";
import { getFlowNodes } from "@/components/patterns/flow/flow-layout";
import {
    COLUMN_DELAY,
    DRAW_DURATION,
    NODE_WIDTH,
} from "@/components/patterns/flow/flow-constants";

interface FlowChartInput {
    chart: RefObject<HTMLDivElement | null>;
    colorBy: FlowColorBy;
    highlight?: FlowHighlight;
    lastLabels: "inside" | "outside";
    links: FlowLink[];
    nodes: FlowNode[];
}

export function useFlowChart({
    chart,
    colorBy,
    highlight,
    lastLabels,
    links,
    nodes,
}: FlowChartInput) {
    const [active, setActive] = useState<FlowActive>(null);
    const [cursor, setCursor] = useState<string | null>(null);
    const laidOut = getFlowNodes(nodes, links, colorBy);
    const byId = new Map(laidOut.map((node) => [node.id, node]));
    const indexOf = new Map(laidOut.map((node, index) => [node.id, index]));
    const lastColumn = Math.max(0, ...laidOut.map((node) => node.column));
    const isGap = (id: string) => byId.get(id)?.kind === "gap";
    const lit = new Set(highlight?.nodes);
    const highlightKey = highlight?.nodes.join(">");
    const reachable = laidOut.filter((node) => node.kind !== "gap");
    const roving =
        reachable.find((node) => node.id === cursor) ??
        reachable.find((node) => lit.has(node.id)) ??
        reachable[0];

    const moveFocus = (from: FlowLayoutNode, key: string) => {
        const column = reachable.filter((node) => node.column === from.column);
        const at = column.indexOf(from);
        let next: FlowLayoutNode | undefined;
        if (key === "ArrowUp") next = column[at - 1];
        else if (key === "ArrowDown") next = column[at + 1];
        else {
            const side = reachable.filter(
                (node) =>
                    node.column ===
                    from.column + (key === "ArrowRight" ? 1 : -1),
            );
            next =
                side.find((node) => lit.has(node.id)) ??
                side[Math.min(at, side.length - 1)];
        }
        if (!next) return;
        setCursor(next.id);
        chart.current
            ?.querySelector<SVGGElement>(
                `[data-flow-node="${CSS.escape(next.id)}"]`,
            )
            ?.focus();
    };
    const segmentOf = (link: FlowLink) => {
        const at = highlight ? highlight.nodes.indexOf(link.source) : -1;
        return at >= 0 && highlight?.nodes[at + 1] === link.target ? at : -1;
    };
    const drawKey = links
        .map((link) => `${link.source}>${link.target}:${link.value}`)
        .join();
    const [drawnKey, setDrawnKey] = useState<string | null>(null);
    useEffect(() => {
        if (drawnKey === drawKey) return;
        const timer = setTimeout(
            () => setDrawnKey(drawKey),
            lastColumn * COLUMN_DELAY + DRAW_DURATION,
        );
        return () => clearTimeout(timer);
    }, [drawKey, drawnKey, lastColumn]);
    const data = {
        links: links.flatMap((link) => {
            const source = indexOf.get(link.source);
            const target = indexOf.get(link.target);
            return source === undefined || target === undefined
                ? []
                : [{ source, target, value: link.value }];
        }),
        nodes: laidOut.map((node) => ({ ...node, name: node.label })),
    };

    const isLinkActive = (link: FlowLink, index: number) => {
        if (!active) return false;
        if ("link" in active) return active.link === index;
        return link.source === active.node || link.target === active.node;
    };
    const isNodeActive = (node: FlowLayoutNode) => {
        if (!active) return false;
        if ("node" in active) return active.node === node.id;
        const link = links[active.link];
        return link?.source === node.id || link?.target === node.id;
    };

    return {
        active,
        byId,
        data,
        drawKey,
        drawing: drawnKey !== drawKey,
        highlight,
        highlightKey,
        isGap,
        isLinkActive,
        isNodeActive,
        lastColumn,
        links,
        lit,
        moveFocus,
        roving,
        segmentOf,
        setActive,
        setCursor,
        tooltipPosition:
            active && "node" in active ? { y: active.tooltipY } : undefined,
        width:
            lastLabels === "outside" && lastColumn > 0
                ? `calc(100% * ${lastColumn} / ${lastColumn + 1} + ${NODE_WIDTH}px)`
                : undefined,
    };
}
