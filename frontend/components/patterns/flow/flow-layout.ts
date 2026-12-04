import type {
    FlowColorBy,
    FlowLayoutNode,
    FlowLink,
    FlowNode,
} from "@/lib/types/flow";
import {
    exitColor,
    flowPalette,
} from "@/components/patterns/flow/flow-constants";

export function getFlowTotals(nodes: FlowNode[], links: FlowLink[]) {
    const totals = new Map(nodes.map((node) => [node.id, { in: 0, out: 0 }]));
    for (const link of links) {
        const source = totals.get(link.source);
        const target = totals.get(link.target);
        if (source) source.out += link.value;
        if (target) target.in += link.value;
    }
    return totals;
}

export function getFlowColumns(nodes: FlowNode[], links: FlowLink[]) {
    const columns = new Map<string, number>();
    const visit = (id: string, seen: Set<string>): number => {
        const known = columns.get(id);
        if (known !== undefined) return known;
        const parents = links.filter(
            (link) => link.target === id && !seen.has(link.source),
        );
        const column = parents.length
            ? Math.max(
                  ...parents.map(
                      (link) => visit(link.source, new Set([...seen, id])) + 1,
                  ),
              )
            : 0;
        columns.set(id, column);
        return column;
    };
    for (const node of nodes) visit(node.id, new Set());
    return columns;
}

export function getFlowNodes(
    nodes: FlowNode[],
    links: FlowLink[],
    colorBy: FlowColorBy = "source",
): FlowLayoutNode[] {
    const totals = getFlowTotals(nodes, links);
    const columns = getFlowColumns(nodes, links);
    const lastColumn = Math.max(0, ...columns.values());
    const placed = new Map<string, FlowLayoutNode>();
    for (let column = 0; column <= lastColumn; column++) {
        nodes
            .filter((node) => columns.get(node.id) === column)
            .forEach((node, index) => {
                const total = totals.get(node.id);
                placed.set(node.id, {
                    ...node,
                    color:
                        node.color ??
                        (node.kind === "exit"
                            ? exitColor
                            : flowPalette[index % flowPalette.length]),
                    column,
                    value: total ? Math.max(total.in, total.out) : 0,
                });
            });
    }
    for (
        let column = 1;
        colorBy === "source" && column <= lastColumn;
        column++
    ) {
        for (const original of nodes) {
            const node = placed.get(original.id);
            if (
                !node ||
                node.column !== column ||
                original.color ||
                original.kind === "exit"
            ) {
                continue;
            }
            const largest = links
                .filter((link) => link.target === node.id)
                .sort((a, b) => b.value - a.value)[0];
            if (largest)
                node.color = placed.get(largest.source)?.color ?? node.color;
        }
    }
    return nodes.flatMap((node) => {
        const laidOut = placed.get(node.id);
        return laidOut ? [laidOut] : [];
    });
}
