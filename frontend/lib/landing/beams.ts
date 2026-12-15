export type Beam = {
    x: number;
    y: number;
    width: number;
    length: number;
    angle: number;
    speed: number;
    alpha: number;
    ink: number;
    pulse: number;
    pulseSpeed: number;
};

export const BEAM_COUNT = 26;

export const BEAM_SCALE = 0.25;

const BEAM_BLUR = `blur(${26 * BEAM_SCALE}px)`;

const SLANT = 35;

export const createBeamBuffer = (
    w: number,
    h: number,
): CanvasRenderingContext2D | null => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(w * BEAM_SCALE));
    canvas.height = Math.max(1, Math.ceil(h * BEAM_SCALE));
    return canvas.getContext("2d");
};

export const createBeam = (
    w: number,
    h: number,
    inks: number,
    spread = true,
): Beam => {
    return {
        x: spread
            ? Math.random() * w * 1.4 - w * 0.2
            : Math.random() * w * 1.4 - w * 0.4,
        y: spread ? Math.random() * h * 1.8 : h + 60 + Math.random() * h * 0.5,
        width: 40 + Math.random() * 90,
        length: h * (1.1 + Math.random() * 0.8),
        angle: SLANT + (Math.random() - 0.5) * 6,
        speed: 0.35 + Math.random() * 0.7,
        alpha: 0.16 + Math.random() * 0.18,
        ink: Math.floor(Math.random() * inks),
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.012 + Math.random() * 0.02,
    };
};

const paintBeam = (ctx: CanvasRenderingContext2D, beam: Beam, ink: string) => {
    ctx.save();
    ctx.translate(beam.x, beam.y);
    ctx.rotate((beam.angle * Math.PI) / 180);
    ctx.globalAlpha = beam.alpha * (0.75 + Math.sin(beam.pulse) * 0.25);
    const gradient = ctx.createLinearGradient(0, -beam.length, 0, 0);
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(0.35, ink);
    gradient.addColorStop(0.75, ink);
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.fillRect(-beam.width / 2, -beam.length, beam.width, beam.length);
    ctx.restore();
};

export const drawBeams = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    beams: Beam[],
    inks: string[],
    dt: number,
    sharp: CanvasRenderingContext2D,
) => {
    sharp.setTransform(BEAM_SCALE, 0, 0, BEAM_SCALE, 0, 0);
    sharp.clearRect(0, 0, w, h);
    sharp.globalCompositeOperation = "lighter";
    for (let i = 0; i < beams.length; i++) {
        const beam = beams[i];
        const rad = (beam.angle * Math.PI) / 180;
        beam.x += Math.sin(rad) * beam.speed * dt;
        beam.y -= Math.cos(rad) * beam.speed * dt;
        beam.pulse += beam.pulseSpeed * dt;
        if (beam.y < -beam.length * 0.15 || beam.x > w + beam.length)
            beams[i] = createBeam(w, h, inks.length, false);
        paintBeam(sharp, beams[i], inks[beams[i].ink]);
    }
    sharp.globalCompositeOperation = "source-over";
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.filter = BEAM_BLUR;
    ctx.drawImage(sharp.canvas, 0, 0);
    ctx.filter = "none";
};
