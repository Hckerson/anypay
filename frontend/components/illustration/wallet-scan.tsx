import { IllFrame } from "@/components/illustration/ill-frame";
import { IllShield } from "@/components/illustration/ill-shield";
import { IsoDisc } from "@/components/illustration/iso-disc";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { ILLUSTRATION_TITLES } from "@/lib/illustration/copy";
import { iso } from "@/lib/illustration/iso";
import type { ShieldLevel } from "@/lib/types";

const ROW: readonly { glyph: string; r: number; level: ShieldLevel }[] = [
    { glyph: "K", r: 15, level: "ok" },
    { glyph: "R", r: 12, level: "ok" },
    { glyph: "W", r: 14, level: "warn" },
    { glyph: "Z", r: 11, level: "risk" },
];

export function WalletScan({ className }: { className?: string }) {
    const step = 52;
    return (
        <IllFrame
            viewBox="0 0 380 250"
            title={ILLUSTRATION_TITLES.scan}
            className={className}
        >
            <g transform="translate(120 112)">
                <IsoSheet
                    x={-30}
                    y={-34}
                    w={step * ROW.length + 20}
                    d={68}
                    t={7}
                />
                <path
                    className="ill-accent"
                    d={(() => {
                        const [x1, y1] = iso(-22, 26, 7);
                        const [x2, y2] = iso(step * ROW.length - 12, 26, 7);
                        return `M${x1},${y1} L${x2},${y2}`;
                    })()}
                />
                {ROW.map((item, index) => {
                    const [sx, sy] = iso(index * step, 0, 7);
                    return (
                        <g key={item.glyph}>
                            <IsoDisc
                                x={index * step}
                                y={0}
                                r={item.r}
                                z={7}
                                glyph={item.glyph}
                            />
                            <path
                                className="ill-line"
                                d={`M${sx},${sy - 12} L${sx},${sy - 34}`}
                            />
                            <IllShield
                                x={sx}
                                y={sy - 48}
                                s={1.15}
                                level={item.level}
                            />
                        </g>
                    );
                })}
            </g>
        </IllFrame>
    );
}
