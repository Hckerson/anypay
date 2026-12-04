import { useId } from "react";
import { useActiveTooltipDataPoints } from "recharts";

function useChartId() {
    return useId().replace(/:/g, "");
}

function useChartHovered(point: unknown): boolean | null {
    const points = useActiveTooltipDataPoints();
    if (!points || points.length === 0) return null;
    return points.includes(point);
}

export { useChartHovered, useChartId };
