"use client";

import { type RefObject, useEffect, useRef } from "react";

const ITEM_SELECTOR = '[data-slot="segmented-control-item"]';

export function useSegmentedIndicator(rootRef: RefObject<HTMLDivElement | null>) {
    const indicatorRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        const indicator = indicatorRef.current;
        if (!root || !indicator) return;

        let frame: number | undefined;

        const updateIndicator = () => {
            if (frame !== undefined) window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(() => {
                frame = undefined;
                const selectedItem = root.querySelector<HTMLElement>(`${ITEM_SELECTOR}[data-checked]`);
                if (!selectedItem) {
                    indicator.removeAttribute("data-ready");
                    return;
                }
                const rootRect = root.getBoundingClientRect();
                const selectedRect = selectedItem.getBoundingClientRect();
                indicator.style.setProperty("--active-tab-left", `${selectedRect.left - rootRect.left - root.clientLeft}px`);
                indicator.style.setProperty("--active-tab-width", `${selectedRect.width}px`);
                indicator.style.setProperty("--active-tab-height", `${selectedRect.height}px`);
                indicator.style.setProperty("--active-tab-top", `${selectedRect.top - rootRect.top - root.clientTop}px`);
                indicator.setAttribute("data-ready", "");
                root.querySelectorAll<HTMLElement>(ITEM_SELECTOR).forEach((item) => itemResizeObserver.observe(item));
            });
        };

        const itemResizeObserver = new ResizeObserver(updateIndicator);
        const mutationObserver = new MutationObserver(updateIndicator);
        mutationObserver.observe(root, { attributes: true, attributeFilter: ["data-checked"], childList: true, subtree: true });
        itemResizeObserver.observe(root);
        updateIndicator();

        return () => {
            mutationObserver.disconnect();
            itemResizeObserver.disconnect();
            if (frame !== undefined) window.cancelAnimationFrame(frame);
        };
    }, [rootRef]);

    return indicatorRef;
}
