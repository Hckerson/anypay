"use client";

import { useSyncExternalStore } from "react";
import { COARSE_POINTER_QUERY } from "@/lib/wallet/constants";

function subscribeToPointer(onChange: () => void) {
    const media = window.matchMedia(COARSE_POINTER_QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}

function readPointer() {
    return window.matchMedia(COARSE_POINTER_QUERY).matches;
}

function readOnServer() {
    return false;
}

export function useCoarsePointer() {
    return useSyncExternalStore(subscribeToPointer, readPointer, readOnServer);
}
