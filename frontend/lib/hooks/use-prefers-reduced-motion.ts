"use client";

import { useSyncExternalStore } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/constants";

function subscribeToPreference(onChange: () => void) {
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}

function readPreference() {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function readOnServer() {
    return false;
}

export function usePrefersReducedMotion() {
    return useSyncExternalStore(subscribeToPreference, readPreference, readOnServer);
}
