"use client";

import { useEffect, useRef } from "react";

export const useRouteFocus = (pathname: string, targetId: string) => {
    const previous = useRef(pathname);

    useEffect(() => {
        if (previous.current === pathname) return;
        previous.current = pathname;
        document.getElementById(targetId)?.focus({ preventScroll: true });
    }, [pathname, targetId]);
};
