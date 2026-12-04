import type { RefObject } from "react";

export type EasingFunction = (t: number) => number;

export const easings: Record<string, EasingFunction> = {
    linear: (t) => t,
    easeOut: (t) => 1 - Math.pow(1 - t, 3),
    easeIn: (t) => t * t * t,
    easeInOut: (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    spring: (t) => 1 - Math.pow(Math.cos(t * Math.PI * 0.5), 3),
};

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export function subscribeToReducedMotion(onChange: () => void) {
    const query = window.matchMedia(REDUCED_MOTION);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

export const prefersReducedMotion = () =>
    window.matchMedia(REDUCED_MOTION).matches;

export function resolveEasing(easing: keyof typeof easings | EasingFunction) {
    return typeof easing === "function"
        ? easing
        : easings[easing] || easings.easeOut;
}

export function easedValue(
    startValue: number,
    to: number,
    easedProgress: number,
    decimals: number,
) {
    const currentValue = startValue + (to - startValue) * easedProgress;
    return decimals > 0
        ? Number(currentValue.toFixed(decimals))
        : Math.round(currentValue);
}

export function cancelFrames(
    animationRef: RefObject<number | null>,
    timeoutRef: RefObject<ReturnType<typeof setTimeout> | null>,
) {
    if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
    }
    if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
    }
}
