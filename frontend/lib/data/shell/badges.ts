import { ACTIVE_USERS } from "@/lib/data/analytics/web-analytics/realtime";
import type { ShellPageKey } from "@/lib/types/app-shell-01";

export const SHELL_BADGES: Partial<Record<ShellPageKey, number | string>> = {
    realtime: ACTIVE_USERS,
    reports: 2,
};
