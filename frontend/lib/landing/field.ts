export type FieldVariant = "wave" | "converge";

export type FieldInk = { dot: string; glow: string };

export type Particle = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    lane: number;
};

export const CONVERGE_Y = 0.8;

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

export const spawn = (w: number, h: number, lanes: number): Particle => {
    const lane = Math.floor(Math.random() * lanes);
    const fromLeft = Math.random() < 0.5;
    return {
        x: fromLeft ? -10 : w + 10,
        y: h * (0.1 + Math.random() * 0.8),
        vx: 0,
        vy: 0,
        life: 0,
        lane,
    };
};

export const stepConverge = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    parts: Particle[],
    ink: FieldInk,
    dt: number,
) => {
    ctx.fillStyle = ink.dot;
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 0.16;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    const cy = h * CONVERGE_Y;
    for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const tx = w / 2 + (p.lane - 1) * w * 0.16;
        const dx = tx - p.x;
        const dy = cy - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        p.vx += (dx / dist) * 0.06 * dt;
        p.vy += (dy / dist) * 0.06 * dt;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life += dt;
        const near = dist < 14;
        const low = Math.min(1, Math.max(0.15, (p.y / h - 0.35) / 0.4));
        ctx.globalAlpha = near ? 0.9 : Math.min(0.75, p.life / 40) * low;
        ctx.fillStyle = near ? ink.glow : ink.dot;
        ctx.fillRect(p.x, p.y, near ? 3 : 2, near ? 3 : 2);
        if (near || p.life > 900) parts[i] = spawn(w, h, 3);
    }
    ctx.globalAlpha = 1;
};
