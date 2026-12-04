export const flowPalette = [
    "var(--color-chart-2)",
    "var(--color-chart-3)",
    "var(--color-chart-4)",
    "var(--color-chart-5)",
    "var(--color-chart-1)",
];
export const exitColor = "var(--color-muted-foreground)";

export const NODE_WIDTH = 8;
export const COLUMN_DELAY = 220;
export const DRAW_DURATION = 720;
export const LABEL_GAP = 6;
export const TWO_LINE_LABEL_HEIGHT = 22;
export const TOOLTIP_HEIGHT = 56;

export const flowStyles = `
    @keyframes dashboardblocks-flow-draw {
        from { stroke-dashoffset: 1; }
        to { stroke-dashoffset: 0; }
    }
    @keyframes dashboardblocks-flow-fade {
        from { opacity: 0; }
    }
    @media (prefers-reduced-motion: no-preference) {
        [data-flow-drawing] [data-flow-draw], [data-flow-draw='band'] {
            stroke-dasharray: 1;
            animation: dashboardblocks-flow-draw calc(var(--durations-slower) * 2) var(--timing-functions-out) both;
        }
        [data-flow-draw='band'] { animation-duration: calc(var(--durations-normal) * 2.5); }
        [data-flow-drawing] [data-flow-fade] { animation: dashboardblocks-flow-fade calc(var(--durations-slow) * 2) var(--timing-functions-out) both; }
    }
`;
