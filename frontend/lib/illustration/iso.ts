export type Pt = readonly [number, number];

const COS = 0.866;
const SIN = 0.5;

const round = (value: number) => Math.round(value * 10) / 10;

export const iso = (x: number, y: number, z = 0): Pt => [
    round((x - y) * COS),
    round((x + y) * SIN - z),
];

export const poly = (points: readonly Pt[]) =>
    points.map(([x, y]) => `${x},${y}`).join(" ");

export const line = (from: Pt, to: Pt) =>
    `M${from[0]},${from[1]} L${to[0]},${to[1]}`;

export const RX = 1.2247;

export const RY = 0.7071;

export const FLOOR = "matrix(0.866 0.5 -0.866 0.5 0 0)";

export const GLYPHS = [
    "K",
    "M",
    "R",
    "Z",
    "W",
    "Q",
    "N",
    "A",
    "J",
    "V",
] as const;
