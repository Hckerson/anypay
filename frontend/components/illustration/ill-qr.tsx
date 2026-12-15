const MODULES = [
    "0011010",
    "1010011",
    "0110101",
    "1101001",
    "0100110",
    "1011010",
    "0110011",
] as const;

type IllQrProps = { x: number; y: number; s?: number };

export function IllQr({ x, y, s = 1 }: IllQrProps) {
    const cell = 3.2;
    const finders = [
        [0, 0],
        [16, 0],
        [0, 16],
    ] as const;
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect
                className="ill-paper"
                x={-3}
                y={-3}
                width={33}
                height={33}
                rx={3}
            />
            {finders.map(([fx, fy]) => (
                <g key={`${fx}-${fy}`}>
                    <rect x={fx} y={fy} width={11} height={11} rx={1.5} />
                    <rect
                        className="ill-ink-fill"
                        x={fx + 3.2}
                        y={fy + 3.2}
                        width={4.6}
                        height={4.6}
                        rx={0.6}
                    />
                </g>
            ))}
            {MODULES.flatMap((row, r) =>
                [...row].map((bit, c) =>
                    bit === "1" ? (
                        <rect
                            key={`${r}-${c}`}
                            className="ill-ink-fill"
                            x={13.4 + c * cell * 0.6}
                            y={13.4 + r * cell * 0.6}
                            width={1.6}
                            height={1.6}
                        />
                    ) : null,
                ),
            )}
        </g>
    );
}
