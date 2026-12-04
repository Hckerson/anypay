"use client";

import { useEffect, useRef, useState } from "react";

export function useAppPanelPresence(open: boolean) {
    const frameRef = useRef<HTMLDivElement>(null);
    const [present, setPresent] = useState(open);
    const [shown, setShown] = useState(open);
    if (open && !present) setPresent(true);
    if (!open && shown) setShown(false);

    useEffect(() => {
        if (!open || shown) return;
        const frame = requestAnimationFrame(() => setShown(true));
        return () => cancelAnimationFrame(frame);
    }, [open, shown]);

    useEffect(() => {
        const frame = frameRef.current;
        if (open || !present) return;
        let current = true;
        Promise.all(
            (frame?.getAnimations() ?? []).map(
                (animation) => animation.finished,
            ),
        ).then(
            () => {
                if (current) setPresent(false);
            },
            () => {},
        );
        return () => {
            current = false;
        };
    }, [open, present]);

    return { frameRef, present, shown };
}
