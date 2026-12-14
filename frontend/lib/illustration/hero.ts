import type { CSSProperties } from "react";

export const HERO_CARD = { x: 448, y: 232, w: 124, d: 196, t: 6 } as const;

export const HERO_SETTLED = { x: 494, y: 204 } as const;

export const HERO_TICK = { x: 456, y: 286 } as const;

export const HERO_PIECES = [
    { x: 70, y: 112, r: 15, z: 18, glyph: "K", delay: 0 },
    { x: 150, y: 64, r: 10, z: 28, glyph: "M", delay: 40 },
    { x: 206, y: 150, r: 19, z: 10, glyph: "R", delay: 70 },
    { x: 92, y: 230, r: 23, z: 6, glyph: "Z", delay: 30 },
    { x: 196, y: 262, r: 11, z: 30, glyph: "W", delay: 110 },
    { x: 300, y: 380, r: 14, z: 16, glyph: "Q", delay: 90 },
    { x: 50, y: 342, r: 12, z: 22, glyph: "N", delay: 150 },
    { x: 150, y: 360, r: 21, z: 4, glyph: "A", delay: 60 },
    { x: 250, y: 420, r: 9, z: 20, glyph: "J", delay: 180 },
    { x: 96, y: 432, r: 13, z: 12, glyph: "V", delay: 130 },
    { x: 300, y: 196, r: 8, z: 38, glyph: "X", delay: 200 },
] as const;

const U = [0.866, 0.5] as const;

const V = [0.866, -0.5] as const;

const corner = (from: { x: number; y: number }) => {
    const dx = HERO_SETTLED.x - from.x;
    const dy = HERO_SETTLED.y - from.y;
    const det = U[0] * V[1] - U[1] * V[0];
    const a = (dx * V[1] - dy * V[0]) / det;
    return {
        x: Math.round(from.x + a * U[0]),
        y: Math.round(from.y + a * U[1]),
    };
};

const stream = (x: number, y: number, glyph: string, delay: number) => ({
    from: { x, y },
    mid: corner({ x, y }),
    glyph,
    delay,
});

export const HERO_STREAMS = [
    stream(206, 140, "R", 100),
    stream(92, 222, "Z", 180),
    stream(150, 352, "A", 260),
] as const;

export const HERO_FLOOR = [
    { from: { x: -20, y: 150 }, to: { x: 640, y: 531 } },
    { from: { x: -20, y: 40 }, to: { x: 420, y: 294 } },
    { from: { x: 300, y: 470 }, to: { x: 640, y: 274 } },
] as const;

export const HERO_TRAVEL_START = 250;

export const HERO_TRAVEL_STEP = 120;

export const HERO_CLOSE_AT = 1000;

export const HERO_SETTLE_AT = 1060;

export const HERO_TICK_AT = 1260;

export const heroAt = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

type HeroStream = (typeof HERO_STREAMS)[number];

export const heroRoute = (stream: HeroStream) =>
    `M${stream.from.x},${stream.from.y} L${stream.mid.x},${stream.mid.y} L${HERO_SETTLED.x},${HERO_SETTLED.y}`;

export const heroTravel = (stream: HeroStream, index: number) =>
    ({
        "--d": `${HERO_TRAVEL_START + index * HERO_TRAVEL_STEP}ms`,
        "--mx": `${stream.mid.x - stream.from.x}px`,
        "--my": `${stream.mid.y - stream.from.y}px`,
        "--tx": `${HERO_SETTLED.x - stream.from.x}px`,
        "--ty": `${HERO_SETTLED.y - stream.from.y}px`,
    }) as CSSProperties;
