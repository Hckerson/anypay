"use client";

import { DOCKED_PANEL_QUERY } from "@/lib/app-shell/constants";
import { useSyncExternalStore } from "react";

function subscribeToDocked(onChange: () => void) {
    const query = window.matchMedia(DOCKED_PANEL_QUERY);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

export function useDockedPanel() {
    return useSyncExternalStore(
        subscribeToDocked,
        () => window.matchMedia(DOCKED_PANEL_QUERY).matches,
        () => false,
    );
}
