"use client";

import { useSyncExternalStore } from "react";

type PageUrl = { href: string; origin: string };

let cached: PageUrl | null = null;

function subscribeToLocation(onChange: () => void) {
    window.addEventListener("popstate", onChange);
    return () => window.removeEventListener("popstate", onChange);
}

function readLocation(): PageUrl {
    const { href, origin } = window.location;
    if (cached?.href !== href) cached = { href, origin };
    return cached;
}

function readOnServer(): PageUrl | null {
    return null;
}

export function usePageUrl() {
    return useSyncExternalStore<PageUrl | null>(subscribeToLocation, readLocation, readOnServer);
}
