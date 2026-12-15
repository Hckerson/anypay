import type { CSSProperties } from "react";
import { iso } from "@/lib/illustration/iso";

type IsoSeamProps = {
    from: readonly [number, number];
    to: readonly [number, number];
    z?: number;
    segments?: number;
    closed?: boolean;
    part?: string;
    delay?: number;
};

export function IsoSeam({
    from,
    to,
    z = 0,
    segments = 6,
    closed = false,
    part,
    delay = 0,
}: IsoSeamProps) {
    const at = (share: number) =>
        iso(
            from[0] + (to[0] - from[0]) * share,
            from[1] + (to[1] - from[1]) * share,
            z,
        );
    const step = 1 / segments;
    const [sx, sy] = at(0);
    const [ex, ey] = at(1);
    return (
        <g>
            {Array.from({ length: segments }, (_, index) => {
                const [x1, y1] = at(index * step + step * 0.14);
                const [x2, y2] = at((index + 1) * step - step * 0.14);
                return (
                    <path
                        key={index}
                        className="ill-accent"
                        opacity={0.4}
                        d={`M${x1},${y1} L${x2},${y2}`}
                    />
                );
            })}
            {closed ? (
                <path
                    data-part={part}
                    style={{ "--d": `${delay}ms` } as CSSProperties}
                    className="ill-accent"
                    pathLength={1}
                    d={`M${sx},${sy} L${ex},${ey}`}
                />
            ) : null}
        </g>
    );
}
