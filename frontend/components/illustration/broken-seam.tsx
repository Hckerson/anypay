import { IllFrame } from "@/components/illustration/ill-frame";
import { IsoDisc } from "@/components/illustration/iso-disc";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { ILLUSTRATION_TITLES } from "@/lib/illustration/copy";
import { iso } from "@/lib/illustration/iso";

const SHARDS = [
    { x: -74, y: 0, rot: 0, dy: 0 },
    { x: -40, y: 0, rot: 0, dy: 0 },
    { x: 8, y: 6, rot: 14, dy: 6 },
    { x: 40, y: -4, rot: -10, dy: -4 },
    { x: 76, y: 10, rot: 22, dy: 12 },
] as const;

export function BrokenSeam({ className }: { className?: string }) {
    return (
        <IllFrame
            viewBox="0 0 360 210"
            title={ILLUSTRATION_TITLES.broken}
            className={className}
        >
            <g transform="translate(150 104)">
                <IsoSheet
                    x={-90}
                    y={-56}
                    w={78}
                    d={112}
                    t={5}
                    rules={[0.25, 0.38]}
                />
                <g transform="translate(26 14) rotate(6)">
                    <IsoSheet
                        x={-4}
                        y={-56}
                        w={78}
                        d={112}
                        t={5}
                        rules={[0.25]}
                    />
                </g>
                {SHARDS.map((shard) => {
                    const [x1, y1] = iso(shard.x - 12, 20, 5);
                    const [x2, y2] = iso(shard.x + 12, 20, 5);
                    return (
                        <path
                            key={shard.x}
                            className="ill-accent"
                            opacity={shard.rot ? 0.55 : 1}
                            transform={`translate(0 ${shard.dy}) rotate(${shard.rot} ${(x1 + x2) / 2} ${(y1 + y2) / 2})`}
                            d={`M${x1},${y1} L${x2},${y2}`}
                        />
                    );
                })}
            </g>
            <g transform="translate(296 66)">
                <IsoDisc r={12} z={16} glyph="M" />
            </g>
            <g transform="translate(40 168)">
                <IsoDisc r={10} z={4} glyph="J" />
            </g>
        </IllFrame>
    );
}
