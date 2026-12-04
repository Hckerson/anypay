"use client";

import type { LinkComponent } from "@/lib/types/link";
import { createContext, useContext } from "react";

export const LinkContext = createContext<LinkComponent | "a">("a");

export const NavigateContext = createContext<
    ((href: string) => void) | undefined
>(undefined);

export function useLinkNavigate() {
    return useContext(NavigateContext);
}

export function isPlainClick(
    event: Pick<
        MouseEvent,
        "altKey" | "button" | "ctrlKey" | "metaKey" | "shiftKey"
    >,
) {
    return (
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
    );
}
