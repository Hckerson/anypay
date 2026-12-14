"use client";

import { useSyncExternalStore } from "react";
import { HOVER_CAPABLE_QUERY } from "@/lib/constants";

function subscribeToHover(onChange: () => void) {
    const media = window.matchMedia(HOVER_CAPABLE_QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}

function readHover() {
    return window.matchMedia(HOVER_CAPABLE_QUERY).matches;
}

function readOnServer() {
    return false;
}

export function useHoverCapable() {
    return useSyncExternalStore(subscribeToHover, readHover, readOnServer);
}
