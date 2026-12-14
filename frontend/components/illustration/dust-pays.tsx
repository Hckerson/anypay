import { IllFrame } from "@/components/illustration/ill-frame";
import { IsoDisc } from "@/components/illustration/iso-disc";
import { IsoSeam } from "@/components/illustration/iso-seam";
import { ILLUSTRATION_TITLES } from "@/lib/illustration/copy";
import { iso } from "@/lib/illustration/iso";

const PIECES = [
    { glyph: "M", fx: -130, fy: -70, r: 10 },
    { glyph: "Q", fx: -150, fy: 0, r: 13 },
    { glyph: "J", fx: -110, fy: 70, r: 9 },
] as const;

export function DustPays({
    stage = false,
    className,
}: {
    stage?: boolean;
    className?: string;
}) {
    return (
        <IllFrame
            viewBox="0 0 380 240"
            title={ILLUSTRATION_TITLES.dust}
            stage={stage}
            className={className}
        >
            <g transform="translate(176 112)">
                {PIECES.map((piece) => {
                    const [x1, y1] = iso(piece.fx, piece.fy, 4);
                    const [x2, y2] = iso(-40, 0, 4);
                    return (
                        <path
                            key={piece.glyph}
                            className="ill-accent"
                            d={`M${x1},${y1} L${x2},${y2}`}
                        />
                    );
                })}
                <IsoSeam
                    from={[-40, 0]}
                    to={[52, 0]}
                    z={4}
                    segments={4}
                    closed
                />
                {PIECES.map((piece) => (
                    <IsoDisc
                        key={piece.glyph}
                        x={piece.fx}
                        y={piece.fy}
                        r={piece.r}
                        z={4}
                        glyph={piece.glyph}
                    />
                ))}
                <IsoDisc x={78} y={0} r={19} z={4} accent />
            </g>
        </IllFrame>
    );
}
