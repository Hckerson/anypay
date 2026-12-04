import type { ActivePage } from "@/lib/types/analytics-sections";

export const ACTIVE_USERS = 284;

export const REALTIME_PAGE_VIEWS = Array.from({ length: 60 }, (_, second) =>
    Math.round(44 + Math.sin(second / 4) * 12 + Math.cos(second / 1.7) * 5),
);

export const ACTIVE_PAGES: ActivePage[] = [
    { path: "/pricing", users: 71 },
    { path: "/", users: 63 },
    { path: "/docs/getting-started", users: 44 },
    { path: "/blog/launch-week", users: 32 },
    { path: "/changelog", users: 18 },
];
