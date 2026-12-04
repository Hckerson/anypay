export interface FlowNode {
    color?: string;
    id: string;
    kind?: "default" | "exit" | "gap";
    label: string;
}

export interface FlowLink {
    source: string;
    target: string;
    value: number;
}

export interface FlowLayoutNode extends FlowNode {
    color: string;
    column: number;
    value: number;
}

export interface FlowHighlight {
    nodes: string[];
    value: number;
}

export interface FlowPathStep {
    label: string;
}

export type FlowColorBy = "source" | "target";

export type FlowActive =
    { link: number } | { node: string; tooltipY: number } | null;

export type FlowDescribeLink = (
    link: FlowLink,
    source: FlowLayoutNode,
    target: FlowLayoutNode,
) => string;
