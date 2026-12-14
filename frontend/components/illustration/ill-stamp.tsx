type IllStampProps = { x: number; y: number; label: string; s?: number };

export function IllStamp({ x, y, label, s = 1 }: IllStampProps) {
    return (
        <g transform={`translate(${x} ${y}) rotate(-12) scale(${s})`}>
            <rect
                className="ill-ok ill-paper"
                x={-26}
                y={-10}
                width={52}
                height={20}
                rx={5}
                strokeWidth={1.6}
            />
            <text
                className="ill-ok-text"
                fontSize={10.5}
                letterSpacing={2.2}
                textAnchor="middle"
                dominantBaseline="central"
                x={1}
            >
                {label}
            </text>
        </g>
    );
}
