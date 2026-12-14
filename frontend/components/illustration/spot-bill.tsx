import { IllFrame } from "@/components/illustration/ill-frame";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { CURRENCY_GLYPHS, ILLUSTRATION_TITLES } from "@/lib/illustration/copy";
import { FLOOR, iso } from "@/lib/illustration/iso";

export function SpotBill({
    stage = false,
    className,
}: {
    stage?: boolean;
    className?: string;
}) {
    return (
        <IllFrame
            viewBox="0 0 200 140"
            title={ILLUSTRATION_TITLES.spotBill}
            stage={stage}
            className={className}
        >
            <g transform="translate(96 62)">
                <IsoSheet
                    x={-40}
                    y={-56}
                    w={80}
                    d={112}
                    t={4}
                    rules={[0.62, 0.74, 0.86]}
                />
                {CURRENCY_GLYPHS.map((glyph, index) => {
                    const [gx, gy] = iso(
                        -22 + (index % 2) * 30,
                        -36 + Math.floor(index / 2) * 30,
                        4,
                    );
                    return (
                        <g
                            key={glyph}
                            transform={`translate(${gx} ${gy}) ${FLOOR}`}
                        >
                            <rect
                                className={
                                    index === 0
                                        ? "ill-accent ill-accent-soft"
                                        : "ill-paper"
                                }
                                x={-11}
                                y={-11}
                                width={22}
                                height={22}
                                rx={5}
                            />
                            <text
                                className="ill-ink-fill"
                                fontSize={12}
                                textAnchor="middle"
                                dominantBaseline="central"
                            >
                                {glyph}
                            </text>
                        </g>
                    );
                })}
            </g>
        </IllFrame>
    );
}
