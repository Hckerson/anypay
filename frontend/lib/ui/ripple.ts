import { MOTION_DURATION } from "@/lib/constants";

const MS = 1000;

export const RIPPLE = {
    color: "currentColor",
    growMs: MOTION_DURATION.slower * MS,
    fadeInMs: MOTION_DURATION.fast * MS * 0.6,
    fadeOutMs: MOTION_DURATION.slow * MS,
    hoverMs: MOTION_DURATION.fast * MS,
    minimumPressMs: MOTION_DURATION.normal * MS,
    opacity: 0.1,
    hoverOpacity: 0.08,
    seedRatio: 0.2,
    spreadRatio: 1.35,
    spreadPad: 24,
    easeToken: "--timing-functions-out",
} as const;

export type Press = { release: () => void; cancel: () => void };

export type PressOptions = { color: string; duration: number; opacity: number; minimumPressDuration: number };

const REDUCED = "(prefers-reduced-motion: reduce)";

const easing = () => getComputedStyle(document.documentElement).getPropertyValue(RIPPLE.easeToken).trim() || "ease-out";

export const startPress = (
    container: HTMLElement,
    x: number | undefined,
    y: number | undefined,
    { color, duration, opacity, minimumPressDuration }: PressOptions,
    onDone: () => void,
): Press | null => {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const size = Math.max(Math.floor(Math.max(rect.width, rect.height) * RIPPLE.seedRatio), 1);
    const scale = (Math.hypot(rect.width, rect.height) * RIPPLE.spreadRatio + RIPPLE.spreadPad) / size;
    const end = { x: (rect.width - size) / 2, y: (rect.height - size) / 2 };
    const start = x != null && y != null ? { x: x - rect.left - size / 2, y: y - rect.top - size / 2 } : end;
    const reduced = window.matchMedia(REDUCED).matches;
    const el = document.createElement("span");
    Object.assign(el.style, {
        background: `radial-gradient(closest-side, ${color} 80%, transparent 100%)`,
        borderRadius: "50%",
        height: `${size}px`,
        width: `${size}px`,
        left: "0",
        top: "0",
        opacity: "0",
        pointerEvents: "none",
        position: "absolute",
        willChange: "transform, opacity",
    });
    container.appendChild(el);
    const grow = el.animate(
        [
            { transform: `translate(${start.x}px, ${start.y}px) scale(1)` },
            { transform: `translate(${end.x}px, ${end.y}px) scale(${scale})` },
        ],
        { duration: reduced ? 0 : duration, easing: easing(), fill: "forwards" },
    );
    el.animate([{ opacity: 0 }, { opacity }], { duration: RIPPLE.fadeInMs, fill: "forwards" });
    const startedAt = performance.now();
    let released = false;
    let timer: number | undefined;
    const cleanup = () => {
        window.clearTimeout(timer);
        grow.cancel();
        el.remove();
        onDone();
    };
    return {
        cancel: cleanup,
        release: () => {
            if (released) return;
            released = true;
            const wait = Math.max(0, minimumPressDuration - (performance.now() - startedAt));
            timer = window.setTimeout(() => {
                const fade = el.animate([{ opacity }, { opacity: 0 }], { duration: RIPPLE.fadeOutMs, fill: "forwards" });
                fade.onfinish = cleanup;
            }, wait);
        },
    };
};
