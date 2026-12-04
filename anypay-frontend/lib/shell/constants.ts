import { ANALYTICS_ROUTE } from "@/lib/analytics/constants";

export const SHELL_ICONS = [
    "activity",
    "activityHeartbeat",
    "book",
    "chartLine",
    "creditCard",
    "dashboard",
    "fileText",
    "help",
    "layoutDashboard",
    "layoutRows",
    "package",
    "report",
    "route",
    "settings",
    "shoppingCart",
    "tag",
    "target",
    "userCircle",
    "users",
    "waveSine",
    "world",
] as const;

export const SHELL_PAGES = {
    overview: {
        href: ANALYTICS_ROUTE,
        icon: "layoutDashboard",
        title: "Overview",
    },
    realtime: {
        href: "/realtime",
        icon: "activityHeartbeat",
        title: "Realtime",
    },
    reports: { href: "/reports", icon: "report", title: "Reports" },
    pages: { href: "/pages", icon: "fileText", title: "Pages" },
    sources: { href: "/sources", icon: "route", title: "Sources" },
    goals: { href: "/goals", icon: "target", title: "Goals" },
    settings: { href: "/settings", icon: "settings", title: "Settings" },
    help: { href: "/help", icon: "help", title: "Help" },
    account: { href: "/account", icon: "userCircle", title: "Account" },
    billing: { href: "/billing", icon: "creditCard", title: "Billing" },
} as const;

export const SHELL_NAV = {
    sections: [
        { pages: ["overview", "realtime", "reports"] },
        { label: "Explore", pages: ["pages", "sources", "goals"] },
    ],
    secondary: [{ pages: ["settings", "help"] }],
    userLinks: ["account", "billing"],
} as const;

export const PAGE_PENDING_COPY = {
    back: `Back to ${SHELL_PAGES.overview.title}`,
    description:
        "This page isn't built yet. Its reports will appear here once it is.",
} as const;

export const NOTIFICATIONS_COPY = {
    empty: "You're all caught up.",
    title: "Notifications",
} as const;

export const SHELL_PLACEHOLDER = {
    rows: ["w-2/5", "w-1/3", "w-1/2", "w-1/4", "w-2/5", "w-1/3"],
    stats: ["w-20", "w-24", "w-16"],
} as const;
