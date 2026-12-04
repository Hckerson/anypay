"use client";

import {
    cancelFrames,
    type EasingFunction,
    easedValue,
    easings,
    prefersReducedMotion,
    resolveEasing,
} from "@/lib/hooks/animated-number-frames";
import { useCallback, useRef, useState } from "react";

interface UseNumberTweenOptions {
    duration: number;
    easing: keyof typeof easings | EasingFunction;
    from: number;
}

export function useNumberTween(
    to: number,
    { duration, easing, from }: UseNumberTweenOptions,
) {
    const [value, setValue] = useState(from);
    const [isAnimating, setIsAnimating] = useState(false);
    const displayedValueRef = useRef(from);
    const animationRef = useRef<number | null>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const decimals = to.toString().split(".")[1]?.length || 0;

    const easingFn = resolveEasing(easing);

    const cancel = useCallback(
        () => cancelFrames(animationRef, timeoutRef),
        [],
    );

    const jumpTo = useCallback((next: number) => {
        displayedValueRef.current = next;
        setValue(next);
        setIsAnimating(false);
    }, []);

    const animate = useCallback(
        (startValue: number = displayedValueRef.current) => {
            cancel();

            if (prefersReducedMotion()) {
                jumpTo(to);
                return;
            }

            const startTime = performance.now();

            setIsAnimating(true);

            const tick = (currentTime: number) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const rounded = easedValue(
                    startValue,
                    to,
                    easingFn(progress),
                    decimals,
                );

                displayedValueRef.current = rounded;
                setValue(rounded);

                if (progress < 1) {
                    animationRef.current = requestAnimationFrame(tick);
                } else {
                    setIsAnimating(false);
                    animationRef.current = null;
                }
            };

            animationRef.current = requestAnimationFrame(tick);
        },
        [cancel, jumpTo, to, duration, easingFn, decimals],
    );

    return {
        animate,
        cancel,
        displayedValueRef,
        isAnimating,
        jumpTo,
        timeoutRef,
        value,
    };
}
