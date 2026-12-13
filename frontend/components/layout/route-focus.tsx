"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { MAIN_CONTENT_ID } from "@/lib/constants";

export function RouteFocus() {
    const pathname = usePathname();
    const first = useRef(true);
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        document.getElementById(MAIN_CONTENT_ID)?.focus({ preventScroll: true });
    }, [pathname]);
    return null;
}
