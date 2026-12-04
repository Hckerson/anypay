export type ChartValueFormatter = (value: number) => string;

export interface ChartHoverBarLook {
    className?: string;
    color?: string;
    fill: string;
    fillOpacity?: number;
}

export interface ChartMarker {
    x: string | number;
    label: string;
}

export type ChartMarkerAnchor = "start" | "end";

export type ChartPanelKeyShape =
    "dashed" | "hatched" | "line" | "outline" | "rect";

export interface ChartPanelLegendItem {
    color: string;
    label: string;
    shape?: ChartPanelKeyShape;
}

export interface ChartPanelTableColumn {
    format?: ChartValueFormatter;
    key: string;
    label: string;
}
