"use client";

import { useEffect, useRef } from "react";
import {
    BEAM_COUNT,
    BEAM_SCALE,
    type Beam,
    createBeam,
    createBeamBuffer,
    drawBeams,
} from "@/lib/landing/beams";
import { drawWave, type FieldVariant } from "@/lib/landing/field";
import { cn } from "@/lib/utils/cn";

const DPR_CAP = 2;
const STILL_STEPS = 90;

export function LandingField({
    variant,
    className,
}: {
    variant: FieldVariant;
    className?: string;
}) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;
        const style = getComputedStyle(canvas);
        const read = (name: string) => style.getPropertyValue(name).trim();
        const ink = {
            dot: read("--colors-stage-line"),
            glow: read("--colors-stage-glow"),
        };
        const inks = [
            read("--colors-stage-glow"),
            read("--colors-stage-action"),
            read("--colors-stage-line"),
        ];
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        let w = 0;
        let h = 0;
        let frame = 0;
        let last = 0;
        let visible = false;
        let beams: Beam[] = [];
        let sharp: CanvasRenderingContext2D | null = null;

        const paint = (now: number, dt: number) => {
            if (variant === "wave") drawWave(ctx, w, h, now / 1000, ink);
            else if (sharp) drawBeams(ctx, w, h, beams, inks, dt, sharp);
        };
        const size = () => {
            const dpr =
                variant === "beams"
                    ? BEAM_SCALE
                    : Math.min(devicePixelRatio || 1, DPR_CAP);
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (variant === "beams") sharp = createBeamBuffer(w, h);
            beams = Array.from({ length: BEAM_COUNT }, () =>
                createBeam(w, h, inks.length),
            );
            if (still) for (let i = 0; i < STILL_STEPS; i++) paint(0, 1);
        };
        const loop = (now: number) => {
            const dt = Math.min(3, last ? (now - last) / 16.7 : 1);
            last = now;
            paint(now, dt);
            frame =
                visible && !document.hidden ? requestAnimationFrame(loop) : 0;
        };
        const start = () => {
            if (still || frame || !visible || document.hidden) return;
            last = 0;
            frame = requestAnimationFrame(loop);
        };

        size();
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            start();
        });
        io.observe(canvas);
        const ro = new ResizeObserver(size);
        ro.observe(canvas);
        document.addEventListener("visibilitychange", start);
        return () => {
            cancelAnimationFrame(frame);
            io.disconnect();
            ro.disconnect();
            document.removeEventListener("visibilitychange", start);
        };
    }, [variant]);

    return (
        <canvas
            ref={ref}
            aria-hidden
            className={cn(
                "pointer-events-none absolute inset-0 size-full",
                className,
            )}
        />
    );
}
