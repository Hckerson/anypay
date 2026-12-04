import { getFlowTotals } from "@/components/patterns/flow";
import type { Flow1Stats } from "@/lib/types/analytics-sections";
import type { FlowLink, FlowNode } from "@/lib/types/flow";

export function getFlow1Stats(
    nodes: FlowNode[],
    links: FlowLink[],
    goal: string,
): Flow1Stats {
    const totals = getFlowTotals(nodes, links);
    const sessions = nodes
        .filter((node) => (totals.get(node.id)?.in ?? 0) === 0)
        .reduce((sum, node) => sum + (totals.get(node.id)?.out ?? 0), 0);
    const converted = totals.get(goal)?.in ?? 0;
    const bounced = nodes
        .filter((node) => node.kind === "exit")
        .reduce((sum, node) => sum + (totals.get(node.id)?.in ?? 0), 0);
    const best = nodes
        .filter((node) =>
            links.some(
                (link) => link.source === node.id && link.target === goal,
            ),
        )
        .map((node) => ({
            label: node.label,
            rate:
                (links.find(
                    (link) => link.source === node.id && link.target === goal,
                )?.value ?? 0) / (totals.get(node.id)?.out || 1),
        }))
        .sort((a, b) => b.rate - a.rate)[0];
    const goalLabel = nodes.find((node) => node.id === goal)?.label;
    return { best, bounced, converted, goalLabel, sessions };
}
