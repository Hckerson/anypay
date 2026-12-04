interface ChartRisingBarProps {
    height?: number;
    index?: number;
    width?: number;
    x?: number;
    y?: number;
}

function chartRisingBar({
    fill,
    revealed,
    stagger = 20,
}: {
    fill: (index: number) => string;
    revealed: boolean;
    stagger?: number;
}) {
    return function ChartRisingBar({
        height = 0,
        index = 0,
        width = 0,
        x = 0,
        y = 0,
    }: ChartRisingBarProps) {
        return (
            <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx={2}
                fill={fill(index)}
                className="origin-bottom transition-transform duration-(--durations-slower) ease-(--timing-functions-smooth) [transform-box:fill-box] motion-reduce:transition-none"
                style={{
                    transform: revealed ? undefined : "scaleY(0)",
                    transitionDelay: `${index * stagger}ms`,
                }}
            />
        );
    };
}

export { chartRisingBar };
