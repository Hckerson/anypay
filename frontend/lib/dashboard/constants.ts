import { DASHBOARD_ROUTE } from "@/lib/constants";

export { DASHBOARD_ROUTE };

export { USERS_COPY } from "@/lib/dashboard/users-copy";

export { USERS_CREATE_COPY, USERS_LIVE } from "@/lib/dashboard/users-create-copy";

export { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";

export const SETTINGS_ROUTE = `${DASHBOARD_ROUTE}/settings`;

export const USERS_ROUTE = `${DASHBOARD_ROUTE}/users`;

export const STATS_ROUTE = `${DASHBOARD_ROUTE}/stats`;

export const ROLE_HOME = {
    ADMIN: USERS_ROUTE,
    USER: SETTINGS_ROUTE,
} as const;

export const DASHBOARD_LABEL = "Dashboard";

export const DASHBOARD_NAV = [
    { href: SETTINGS_ROUTE, label: "Settings", icon: "settings" },
] as const;

export const userRoute = (id: string, search = "") => `${USERS_ROUTE}/${encodeURIComponent(id)}${search ? `?${search}` : ""}`;

export type DashboardTab = { href: string; label: string; count?: number };

export const SETTINGS_LABEL = "Settings";

export const ADMIN_TABS = [
    { href: USERS_ROUTE, label: "Users" },
    { href: STATS_ROUTE, label: "Sign-ups" },
    { href: SETTINGS_ROUTE, label: SETTINGS_LABEL },
] as const;

export const MEMBER_TABS = [{ href: SETTINGS_ROUTE, label: SETTINGS_LABEL }] as const;

export const ROLE_LABELS = { ADMIN: "Admin", USER: "Member" } as const;

export const BREADCRUMB_LABEL = "Breadcrumb";

export const DASHBOARD_SEARCH_LABEL = "Search pages and actions";

export const GO_TO_LABEL = "Go to";

export const ACTIONS_LABEL = "Actions";

export const SEARCH_KEYS = { mac: "⌘K", other: "Ctrl K" } as const;

export const SECTION_NAV_LABEL = "Dashboard sections";

export const NAV_LABEL = "Main";

export const ACCOUNT_MENU_LABEL = "Account";

export const SIGN_OUT_LABEL = "Log out";

export const SIGNED_OUT_MESSAGE = "Your session has ended. Sign in again.";

export const NOTIFICATIONS_KEY = ["notifications"] as const;

export const NOTIFICATIONS_POLL_MS = 60_000;

export const NOTIFICATIONS_LABEL = "Notifications";

export const notificationsButtonLabel = (unread: number) =>
    unread > 0 ? `${NOTIFICATIONS_LABEL}, ${unread} unread` : NOTIFICATIONS_LABEL;

export const UNREAD_BADGE_MAX = 9;

export const NOTIFICATIONS_EMPTY = {
    ADMIN: "Nothing new. Sign-ups, paid bills and payments that need review show up here.",
    USER: "Nothing new yet.",
} as const;

export const NOTIFICATIONS_FAILED = "We couldn't load notifications.";

export const NOTIFICATIONS_GUEST = "Notifications need a signed-in account.";

export const NOTIFICATIONS_SIGN_IN = "Sign in";

export const NOTIFICATION_COPY = {
    USER_JOINED: (name: string) => `${name} joined`,
    BILL_PAID: (amount: string) => `A ${amount} bill was paid`,
    BILL_NEEDS_REVIEW: (amount: string) => `A payment on a ${amount} bill needs review`,
} as const;

export const NEW_LABEL = "New";

export const THEME_LABEL = "Theme";

export const THEME_LABELS = { system: "System", light: "Light", dark: "Dark" } as const;

export const accountButtonLabel = (name: string) => `${ACCOUNT_MENU_LABEL}: ${name}`;
