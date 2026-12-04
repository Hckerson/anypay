import type { ComponentProps } from "react";
import type { Area } from "recharts";

type AreaProps = ComponentProps<typeof Area>;

function tinyAreaGradient(fill: AreaProps["fill"]): fill is string {
    return typeof fill === "string" && fill !== "none";
}

function TinyAreaChartGradients({
    areas,
    id,
}: {
    areas: AreaProps[];
    id: string;
}) {
    return areas.map((areaProps, index) =>
        tinyAreaGradient(areaProps.fill) ? (
            <linearGradient
                key={index}
                id={`${id}-${index}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
            >
                <stop
                    offset="0%"
                    stopColor={areaProps.fill}
                    stopOpacity={Number(areaProps.fillOpacity ?? 0.3)}
                />
                <stop
                    offset="100%"
                    stopColor={areaProps.fill}
                    stopOpacity={0}
                />
            </linearGradient>
        ) : null,
    );
}

export { TinyAreaChartGradients, tinyAreaGradient };
