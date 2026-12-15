import type { CSSProperties, ReactNode } from "react";
import { iso, poly } from "@/lib/illustration/iso";

type IsoSheetProps = {
    x?: number;
    y?: number;
    w: number;
    d: number;
    t?: number;
    z?: number;
    rules?: readonly number[];
    accent?: boolean;
    part?: string;
    delay?: number;
    children?: ReactNode;
};

export function IsoSheet({
    x = 0,
    y = 0,
    w,
    d,
    t = 4,
    z = 0,
    rules = [],
    accent = false,
    part,
    delay = 0,
    children,
}: IsoSheetProps) {
    const top = z + t;
    const face = [
        iso(x, y, top),
        iso(x + w, y, top),
        iso(x + w, y + d, top),
        iso(x, y + d, top),
    ];
    const right = [
        iso(x + w, y, top),
        iso(x + w, y + d, top),
        iso(x + w, y + d, z),
        iso(x + w, y, z),
    ];
    const front = [
        iso(x, y + d, top),
        iso(x + w, y + d, top),
        iso(x + w, y + d, z),
        iso(x, y + d, z),
    ];
    const rows = rules.map((share) => y + d * share);
    return (
        <g data-part={part} style={{ "--d": `${delay}ms` } as CSSProperties}>
            {accent ? (
                <polygon className="ill-glow" points={poly(face)} />
            ) : null}
            <polygon className="ill-shade" points={poly(right)} />
            <polygon className="ill-shade" points={poly(front)} />
            <polygon className="ill-paper" points={poly(face)} />
            {rows.map((row, index) => {
                const [x1, y1] = iso(x + w * 0.14, row, top);
                const [x2, y2] = iso(
                    x + w * (index % 2 ? 0.62 : 0.86),
                    row,
                    top,
                );
                return (
                    <path
                        key={row}
                        className="ill-line"
                        d={`M${x1},${y1} L${x2},${y2}`}
                    />
                );
            })}
            {children}
        </g>
    );
}
