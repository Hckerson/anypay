import { HERO_CARD } from "@/lib/illustration/hero";

const GLOW_ID = "hero-card-glow";

export function HeroGlow() {
    return (
        <>
            <defs>
                <radialGradient id={GLOW_ID}>
                    <stop offset="0" className="hero-glow-core" />
                    <stop offset="0.45" className="hero-glow-mid" />
                    <stop offset="1" className="hero-glow-edge" />
                </radialGradient>
            </defs>
            <ellipse
                data-part="glow"
                cx={HERO_CARD.x + 10}
                cy={HERO_CARD.y + 8}
                rx={250}
                ry={150}
                fill={`url(#${GLOW_ID})`}
                stroke="none"
            />
        </>
    );
}
