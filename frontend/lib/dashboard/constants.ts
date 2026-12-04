import { DASHBOARD_ROUTE } from "@/lib/constants";

export { DASHBOARD_ROUTE };

export const SETTINGS_ROUTE = `${DASHBOARD_ROUTE}/settings`;

export const DASHBOARD_LABEL = "Dashboard";

export const DASHBOARD_NAV = [
    { href: SETTINGS_ROUTE, label: "Settings", icon: "settings" },
] as const;

export const NAV_LABEL = "Main";

export const SKIP_LINK_LABEL = "Skip to content";

export const ACCOUNT_MENU_LABEL = "Account";

export const SIGN_OUT_LABEL = "Sign out";

export const SIGNED_OUT_MESSAGE = "Your session has ended. Sign in again.";
