"use client";

import { useEffect, useRef } from "react";
import {
    drawWave,
    type FieldVariant,
    type Particle,
    spawn,
    stepConverge,
} from "@/lib/landing/field";
import { cn } from "@/lib/utils/cn";

const DPR_CAP = 2;
const PARTICLES = 140;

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
        const ink = {
            dot: style.getPropertyValue("--colors-stage-line").trim(),
            glow: style.getPropertyValue("--colors-stage-glow").trim(),
        };
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        let w = 0;
        let h = 0;
        let frame = 0;
        let last = 0;
        let visible = false;
        let parts: Particle[] = [];

        const size = () => {
            const dpr = Math.min(devicePixelRatio || 1, DPR_CAP);
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            parts = Array.from({ length: PARTICLES }, () => ({
                ...spawn(w, h, 3),
                x: Math.random() * w,
            }));
        };
        const paint = (now: number) => {
            const dt = Math.min(3, last ? (now - last) / 16.7 : 1);
            last = now;
            if (variant === "wave") drawWave(ctx, w, h, now / 1000, ink);
            else stepConverge(ctx, w, h, parts, ink, dt);
        };
        const loop = (now: number) => {
            paint(now);
            frame =
                visible && !document.hidden ? requestAnimationFrame(loop) : 0;
        };
        const start = () => {
            if (still || frame || !visible || document.hidden) return;
            last = 0;
            frame = requestAnimationFrame(loop);
        };

        size();
        if (still) {
            if (variant === "wave") drawWave(ctx, w, h, 0, ink);
            else
                for (let i = 0; i < 240; i++)
                    stepConverge(ctx, w, h, parts, ink, 1);
        }
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            start();
        });
        io.observe(canvas);
        const ro = new ResizeObserver(() => {
            size();
            if (still && variant === "wave") drawWave(ctx, w, h, 0, ink);
        });
        ro.observe(canvas);
        const onVis = () => start();
        document.addEventListener("visibilitychange", onVis);
        return () => {
            cancelAnimationFrame(frame);
            io.disconnect();
            ro.disconnect();
            document.removeEventListener("visibilitychange", onVis);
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
