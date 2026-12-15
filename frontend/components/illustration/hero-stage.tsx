import { HeroGlow } from "@/components/illustration/hero-glow";
import { IllFrame } from "@/components/illustration/ill-frame";
import { IllTick } from "@/components/illustration/ill-tick";
import { IsoDisc } from "@/components/illustration/iso-disc";
import { IsoSeam } from "@/components/illustration/iso-seam";
import { IsoSheet } from "@/components/illustration/iso-sheet";
import { ILLUSTRATION_TITLES } from "@/lib/illustration/copy";
import {
    HERO_CARD,
    HERO_CLOSE_AT,
    HERO_FLOOR,
    HERO_PIECES,
    HERO_SETTLE_AT,
    HERO_SETTLED,
    HERO_STREAMS,
    HERO_TICK,
    HERO_TICK_AT,
    heroAt,
    heroRoute,
    heroTravel,
} from "@/lib/illustration/hero";
import { FLOOR, iso, poly } from "@/lib/illustration/iso";

export function HeroStage({ className }: { className?: string }) {
    const { x, y, w, d, t } = HERO_CARD;
    const face = [
        iso(-w / 2, -d / 2, t),
        iso(w / 2, -d / 2, t),
        iso(w / 2, d / 2, t),
        iso(-w / 2, d / 2, t),
    ];
    const [gx, gy] = iso(-w / 2 + 26, -d / 2 + 30, t);
    return (
        <IllFrame
            viewBox="0 0 640 470"
            title={ILLUSTRATION_TITLES.hero}
            stage
            className={`ill-hero ${className ?? ""}`}
        >
            <HeroGlow />
            {HERO_FLOOR.map((rule) => (
                <path
                    key={rule.from.y}
                    className="ill-track"
                    opacity={0.6}
                    d={`M${rule.from.x},${rule.from.y} L${rule.to.x},${rule.to.y}`}
                />
            ))}
            {HERO_STREAMS.map((stream) => (
                <path
                    key={`track-${stream.glyph}`}
                    className="ill-track"
                    d={heroRoute(stream)}
                />
            ))}
            {HERO_STREAMS.map((stream) => (
                <path
                    key={`stream-${stream.glyph}`}
                    data-part="stream"
                    style={heroAt(stream.delay)}
                    className="ill-accent"
                    pathLength={1}
                    d={heroRoute(stream)}
                />
            ))}
            <g transform={`translate(${x} ${y})`}>
                <polygon
                    data-part="settled"
                    style={heroAt(HERO_SETTLE_AT)}
                    className="ill-glow"
                    points={poly(face)}
                />
                <IsoSheet
                    x={-w / 2}
                    y={-d / 2}
                    w={w}
                    d={d}
                    t={t}
                    rules={[0.42, 0.54]}
                />
                <text
                    className="ill-ink-fill"
                    transform={`translate(${gx} ${gy}) ${FLOOR}`}
                    fontSize={22}
                    textAnchor="middle"
                    dominantBaseline="central"
                >
                    ₦
                </text>
                <IsoSeam
                    from={[-w / 2 + 12, d * 0.3]}
                    to={[w / 2 - 12, d * 0.3]}
                    z={t}
                    segments={6}
                    closed
                    part="close"
                    delay={HERO_CLOSE_AT}
                />
            </g>
            {HERO_PIECES.map((piece) => (
                <g
                    key={piece.glyph}
                    transform={`translate(${piece.x} ${piece.y})`}
                >
                    <IsoDisc
                        r={piece.r}
                        z={piece.z}
                        glyph={piece.glyph}
                        part="piece"
                        delay={piece.delay}
                    />
                </g>
            ))}
            {HERO_STREAMS.map((stream, index) => (
                <g
                    key={`traveller-${stream.glyph}`}
                    data-part="traveller"
                    style={heroTravel(stream, index)}
                >
                    <g
                        transform={`translate(${stream.from.x} ${stream.from.y})`}
                    >
                        <IsoDisc r={9} z={4} glyph={stream.glyph} />
                    </g>
                </g>
            ))}
            <g data-part="settled" style={heroAt(HERO_SETTLE_AT)}>
                <g
                    transform={`translate(${HERO_SETTLED.x} ${HERO_SETTLED.y + 12})`}
                >
                    <IsoDisc r={21} z={t} accent />
                </g>
            </g>
            <g data-moment-end="">
                <IllTick
                    x={HERO_TICK.x}
                    y={HERO_TICK.y}
                    r={11}
                    part="tick"
                    delay={HERO_TICK_AT}
                />
            </g>
        </IllFrame>
    );
}
