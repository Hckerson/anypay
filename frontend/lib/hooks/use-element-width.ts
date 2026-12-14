"use client";

import { type RefObject, useLayoutEffect, useState } from "react";

export function useElementWidth(ref: RefObject<HTMLElement | null>, minWidth: number) {
    const [width, setWidth] = useState<number | null>(null);

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) return;
        setWidth(Math.max(minWidth, element.getBoundingClientRect().width));
        const observer = new ResizeObserver(([entry]) => setWidth(Math.max(minWidth, entry.contentRect.width)));
        observer.observe(element);
        return () => observer.disconnect();
    }, [ref, minWidth]);

    return width;
}
