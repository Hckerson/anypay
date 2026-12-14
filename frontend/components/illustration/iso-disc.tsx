import type { CSSProperties } from "react";
import { FLOOR, iso, RX, RY } from "@/lib/illustration/iso";
import { identityIndex } from "@/lib/ui/identity";

type IsoDiscProps = {
    x?: number;
    y?: number;
    r: number;
    z?: number;
    h?: number;
    glyph?: string;
    accent?: boolean;
    part?: string;
    delay?: number;
    style?: CSSProperties;
};

export function IsoDisc({
    x = 0,
    y = 0,
    r,
    z = 0,
    h = r * 0.3,
    glyph,
    accent = false,
    part,
    delay = 0,
    style,
}: IsoDiscProps) {
    const [cx, top] = iso(x, y, z + h);
    const [, bottom] = iso(x, y, z);
    const [, floor] = iso(x, y, 0);
    const rx = r * RX;
    const ry = r * RY;
    const side = `M${cx - rx},${top} L${cx - rx},${bottom} A${rx} ${ry} 0 0 0 ${cx + rx},${bottom} L${cx + rx},${top}`;
    const tone = glyph
        ? `var(--colors-identity-${identityIndex(glyph)})`
        : undefined;
    return (
        <g
            data-part={part}
            style={
                {
                    "--tone": tone,
                    "--d": `${delay}ms`,
                    ...style,
                } as CSSProperties
            }
        >
            {z > 0 ? (
                <ellipse
                    className="ill-faint"
                    cx={cx}
                    cy={floor}
                    rx={rx}
                    ry={ry}
                />
            ) : null}
            {accent ? (
                <ellipse
                    className="ill-glow"
                    cx={cx}
                    cy={top}
                    rx={rx + 3}
                    ry={ry + 2}
                />
            ) : null}
            <path
                className={accent ? "ill-accent-side" : "ill-side"}
                d={`${side} A${rx} ${ry} 0 0 0 ${cx - rx},${top}`}
            />
            <ellipse
                className={accent ? "ill-accent-fill" : "ill-face"}
                cx={cx}
                cy={top}
                rx={rx}
                ry={ry}
            />
            {accent ? (
                <path
                    className="ill-paper-stroke"
                    d={`M${cx - rx * 0.48},${top} L${cx + rx * 0.48},${top}`}
                />
            ) : null}
            {glyph && !accent ? (
                <text
                    className="ill-glyph"
                    transform={`translate(${cx} ${top}) ${FLOOR}`}
                    fontSize={r * 1.05}
                    textAnchor="middle"
                    dominantBaseline="central"
                >
                    {glyph}
                </text>
            ) : null}
        </g>
    );
}
