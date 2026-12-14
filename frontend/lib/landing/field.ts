export type FieldVariant = "wave" | "beams";

export type FieldInk = { dot: string; glow: string };

export type Particle = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    lane: number;
};

const WAVE_COLS = 120;
const WAVE_ROWS = 34;

export const drawWave = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number,
    ink: FieldInk,
) => {
    ctx.clearRect(0, 0, w, h);
    const horizon = h * 0.28;
    for (let r = 0; r < WAVE_ROWS; r++) {
        const depth = r / (WAVE_ROWS - 1);
        const scale = 0.3 + depth * 0.7;
        const rowY = horizon + depth * depth * h * 0.85;
        for (let c = 0; c < WAVE_COLS; c++) {
            const u = c / (WAVE_COLS - 1) - 0.5;
            const x = w / 2 + u * w * (0.8 + depth * 1.1);
            const swell =
                Math.sin(u * 6 + t * 0.55 + depth * 2.4) +
                0.6 * Math.sin(u * 13 - t * 0.4 + depth * 5);
            const lift = swell * Math.cos(depth * 3.2 - t * 0.3) * 64 * scale;
            const crest = swell > 1.05;
            ctx.globalAlpha = Math.min(
                1,
                (0.3 + depth * 0.75) * (crest ? 1.15 : 0.85),
            );
            ctx.fillStyle = crest ? ink.glow : ink.dot;
            const size = (crest ? 1.6 : 1) * (0.9 + scale * 1.5);
            ctx.fillRect(x, rowY - lift, size, size);
        }
    }
    ctx.globalAlpha = 1;
};
