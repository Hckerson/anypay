import { IllFrame } from "@/components/illustration/ill-frame";
import { IllShield } from "@/components/illustration/ill-shield";
import { IsoDisc } from "@/components/illustration/iso-disc";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { ILLUSTRATION_TITLES } from "@/lib/illustration/copy";
import { iso } from "@/lib/illustration/iso";

const ROWS = [
    { glyph: "K", y: -46 },
    { glyph: "R", y: -16 },
    { glyph: "W", y: 14 },
    { glyph: "Q", y: 44 },
] as const;

export function PreviewLens({
    stage = false,
    className,
}: {
    stage?: boolean;
    className?: string;
}) {
    return (
        <IllFrame
            viewBox="0 0 380 250"
            title={ILLUSTRATION_TITLES.preview}
            stage={stage}
            className={className}
        >
            <g transform="translate(150 120)">
                <IsoSheet x={-60} y={-70} w={120} d={140} t={5} />
                {ROWS.map((row) => {
                    const [x1, y1] = iso(-16, row.y, 5);
                    const [x2, y2] = iso(44, row.y, 5);
                    return (
                        <g key={row.glyph}>
                            <path
                                className="ill-line"
                                d={`M${x1},${y1} L${x2},${y2}`}
                            />
                            <IsoDisc
                                x={-38}
                                y={row.y}
                                r={8}
                                z={5}
                                glyph={row.glyph}
                            />
                        </g>
                    );
                })}
            </g>
            <g transform="translate(252 92)">
                <path
                    className="ill-shade"
                    strokeWidth={1.25}
                    d="M34,34 L70,70 L64,76 L28,40 Z"
                />
                <circle className="ill-glow" r={48} />
                <circle className="ill-paper" r={46} />
                <g transform="translate(-6 8)">
                    <IsoDisc r={20} z={4} glyph="R" />
                </g>
                <IllShield x={24} y={-20} s={1.1} level="ok" />
                <path
                    className="ill-line"
                    d="M-26,-22 L6,-22 M-26,-12 L0,-12"
                />
            </g>
        </IllFrame>
    );
}
