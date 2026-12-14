import { IllFrame } from "@/components/illustration/ill-frame";
import { IsoDisc } from "@/components/illustration/iso-disc";
import { ILLUSTRATION_TITLES } from "@/lib/illustration/copy";

const DISCS = [
    { x: 58, y: 78, r: 17, z: 4, glyph: "Z" },
    { x: 104, y: 52, r: 12, z: 20, glyph: "K" },
    { x: 140, y: 88, r: 15, z: 8, glyph: "R" },
    { x: 92, y: 104, r: 9, z: 2, glyph: "W" },
    { x: 160, y: 40, r: 8, z: 26, glyph: "M" },
] as const;

export function SpotTokens({
    stage = false,
    className,
}: {
    stage?: boolean;
    className?: string;
}) {
    return (
        <IllFrame
            viewBox="0 0 200 140"
            title={ILLUSTRATION_TITLES.spotTokens}
            stage={stage}
            className={className}
        >
            <path className="ill-track" d="M20,110 L120,52 M60,130 L190,55" />
            {DISCS.map((disc) => (
                <g
                    key={disc.glyph}
                    transform={`translate(${disc.x} ${disc.y})`}
                >
                    <IsoDisc r={disc.r} z={disc.z} glyph={disc.glyph} />
                </g>
            ))}
        </IllFrame>
    );
}
