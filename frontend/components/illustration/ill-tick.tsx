import type { CSSProperties } from "react";

type IllTickProps = {
    x: number;
    y: number;
    r?: number;
    part?: string;
    delay?: number;
};

export function IllTick({ x, y, r = 10, part, delay = 0 }: IllTickProps) {
    const k = r / 10;
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle
                data-part={part ? "settled" : undefined}
                style={{ "--d": `${delay}ms` } as CSSProperties}
                className="ill-ok ill-ok-fill"
                r={r}
            />
            <path
                data-part={part}
                style={{ "--d": `${delay}ms` } as CSSProperties}
                className="ill-ok"
                strokeWidth={1.6}
                pathLength={1}
                d={`M${-4.2 * k},${0.2 * k} L${-1.2 * k},${3.2 * k} L${4.4 * k},${-3 * k}`}
            />
        </g>
    );
}
