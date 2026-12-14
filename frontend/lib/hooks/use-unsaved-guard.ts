"use client";

import { useEffect, useRef } from "react";

const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

const leavingHrefOf = (event: MouseEvent) => {
    if (event.defaultPrevented || !isPlainClick(event)) return null;
    const anchor = (event.target as Element | null)?.closest?.("a[href]");
    if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank" || anchor.hasAttribute("download")) return null;
    const url = new URL(anchor.href, location.href);
    if (url.origin !== location.origin) return null;
    const isSamePage = url.pathname === location.pathname && url.search === location.search;
    return isSamePage ? null : `${url.pathname}${url.search}${url.hash}`;
};

export function useUnsavedGuard(isDirty: boolean, onLeave: (href: string) => void) {
    const leaveRef = useRef(onLeave);

    useEffect(() => {
        leaveRef.current = onLeave;
    });

    useEffect(() => {
        if (!isDirty) return;
        const warn = (event: BeforeUnloadEvent) => event.preventDefault();
        const intercept = (event: MouseEvent) => {
            const href = leavingHrefOf(event);
            if (!href) return;
            event.preventDefault();
            event.stopPropagation();
            leaveRef.current(href);
        };
        addEventListener("beforeunload", warn);
        addEventListener("click", intercept, true);
        return () => {
            removeEventListener("beforeunload", warn);
            removeEventListener("click", intercept, true);
        };
    }, [isDirty]);
}
