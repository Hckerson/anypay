"use client";

import { useInView } from "@/lib/hooks/use-in-view";
import { useNumberTween } from "@/lib/hooks/use-number-tween";
import {
    type EasingFunction,
    easings,
    prefersReducedMotion,
    subscribeToReducedMotion,
} from "@/lib/hooks/animated-number-frames";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

interface UseAnimatedNumberOptions {
    duration?: number;
    easing?: keyof typeof easings | EasingFunction;
    from?: number;
    threshold?: number;
    rootMargin?: string;
    delay?: number;
    reanimateOnView?: boolean;
}

export function useAnimatedNumber(
    to: number,
    options: UseAnimatedNumberOptions = {},
) {
    const {
        delay = 0,
        duration = 1000,
        easing = "easeOut",
        from = 0,
        reanimateOnView = false,
        rootMargin = "0px",
        threshold = 0.5,
    } = options;

    const hasAnimated = useRef(false);
    const previousTo = useRef(to);
    const {
        animate,
        cancel,
        displayedValueRef,
        isAnimating,
        jumpTo,
        timeoutRef,
        value,
    } = useNumberTween(to, { duration, easing, from });

    const { isInView, ref } = useInView({ rootMargin, threshold });
    const reducedMotion = useSyncExternalStore(
        subscribeToReducedMotion,
        prefersReducedMotion,
        () => false,
    );

    const reset = useCallback(() => {
        cancel();
        jumpTo(from);
        hasAnimated.current = false;
    }, [cancel, jumpTo, from]);

    const startAnimation = useCallback(
        (startValue?: number) => {
            if (delay > 0) {
                timeoutRef.current = setTimeout(
                    () => animate(startValue),
                    delay,
                );
            } else {
                animate(startValue);
            }
        },
        [animate, delay, timeoutRef],
    );

    const startAnimationRef = useRef(startAnimation);
    useEffect(() => {
        startAnimationRef.current = startAnimation;
    }, [startAnimation]);

    useEffect(() => {
        if (!isInView) return;
        if (hasAnimated.current && !reanimateOnView) return;

        const frame = requestAnimationFrame(() => {
            hasAnimated.current = true;
            startAnimationRef.current(
                reanimateOnView ? from : displayedValueRef.current,
            );
        });
        return () => cancelAnimationFrame(frame);
    }, [isInView, reanimateOnView, from, displayedValueRef]);

    useEffect(() => {
        if (previousTo.current === to) return;
        previousTo.current = to;
        if (hasAnimated.current) animate(displayedValueRef.current);
    }, [to, animate, displayedValueRef]);

    useEffect(() => cancel, [cancel]);

    return {
        animate,
        isAnimating: isAnimating && !reducedMotion,
        isInView,
        ref,
        reset,
        value: reducedMotion ? to : value,
    };
}
