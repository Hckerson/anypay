"use client";

import { useEffect, useRef } from "react";

function usePagerFocus(loading: boolean) {
    const previousRef = useRef<HTMLButtonElement>(null);
    const nextRef = useRef<HTMLButtonElement>(null);
    const pressedRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
        const button = pressedRef.current;
        if (!button || loading) return;
        pressedRef.current = null;
        if (!button.disabled) {
            if (document.activeElement !== button) button.focus();
            return;
        }
        const other =
            button === previousRef.current
                ? nextRef.current
                : previousRef.current;
        other?.focus();
    });

    const pressPrevious = () => {
        pressedRef.current = previousRef.current;
    };
    const pressNext = () => {
        pressedRef.current = nextRef.current;
    };

    return { nextRef, pressNext, pressPrevious, previousRef };
}

export { usePagerFocus };
