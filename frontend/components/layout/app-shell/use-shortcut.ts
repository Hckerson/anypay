"use client";

import { useEffect } from "react";

export function useShortcut(key: string | undefined, onPress: () => void) {
    useEffect(() => {
        if (!key) return;
        const letter = key.toLowerCase();
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.defaultPrevented || event.key?.toLowerCase() !== letter)
                return;
            if (!(event.metaKey || event.ctrlKey)) return;
            event.preventDefault();
            onPress();
        };
        window.addEventListener("keydown", onKeyDown, { capture: true });
        return () =>
            window.removeEventListener("keydown", onKeyDown, { capture: true });
    }, [key, onPress]);
}
