interface ChartDotProps {
    cx?: number;
    cy?: number;
    index?: number;
}

function chartLastDot(count: number, color: string) {
    return function ChartDotLast({ cx, cy, index }: ChartDotProps) {
        return index === count - 1 ? (
            <circle
                key={index}
                cx={cx}
                cy={cy}
                r={4}
                fill={color}
                stroke="var(--color-background)"
                strokeWidth={2}
            />
        ) : (
            <g key={index} />
        );
    };
}

function chartLiveDot(count: number, color: string) {
    return function ChartDotLive({ cx, cy, index }: ChartDotProps) {
        return index === count - 1 ? (
            <g key={index}>
                <circle
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill={color}
                    opacity={0.5}
                    className="origin-center animate-ping [transform-box:fill-box] motion-reduce:hidden"
                />
                <circle
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill={color}
                    stroke="var(--color-background)"
                    strokeWidth={2}
                />
            </g>
        ) : (
            <g key={index} />
        );
    };
}

export { chartLastDot, chartLiveDot };
