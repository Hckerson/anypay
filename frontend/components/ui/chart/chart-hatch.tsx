import { chartFadedColor } from "@/components/ui/chart/chart-config";

function ChartHatch({ color, id }: { color: string; id: string }) {
    return (
        <pattern
            id={id}
            width={6}
            height={6}
            patternTransform="rotate(45)"
            patternUnits="userSpaceOnUse"
        >
            <rect width={6} height={6} fill={chartFadedColor(color)} />
            <line
                x1={0}
                x2={0}
                y1={0}
                y2={6}
                stroke={color}
                strokeOpacity={0.35}
                strokeWidth={2}
            />
        </pattern>
    );
}

export { ChartHatch };
