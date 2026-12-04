import "server-only";
import { SHELL_BADGES } from "@/lib/data/shell/badges";
import {
    NOTIFICATIONS_NOW,
    SHELL_NOTIFICATIONS,
} from "@/lib/data/shell/notifications";
import { SHELL_USER } from "@/lib/data/shell/user";
import { SHELL_WORKSPACES } from "@/lib/data/shell/workspaces";
import { SHELL_NAV, SHELL_PAGES } from "@/lib/shell/constants";
import type {
    ShellData,
    ShellNavSectionData,
    ShellPageKey,
} from "@/lib/types/app-shell-01";

const navLink = (key: ShellPageKey) => {
    const badge = SHELL_BADGES[key];
    return { ...SHELL_PAGES[key], ...(badge === undefined ? {} : { badge }) };
};

const navSections = (
    sections: readonly { label?: string; pages: readonly ShellPageKey[] }[],
): ShellNavSectionData[] =>
    sections.map(({ label, pages }) => ({
        ...(label ? { label } : {}),
        items: pages.map(navLink),
    }));

export async function loadShell(): Promise<ShellData> {
    return {
        notifications: SHELL_NOTIFICATIONS,
        now: NOTIFICATIONS_NOW,
        secondarySections: navSections(SHELL_NAV.secondary),
        sections: navSections(SHELL_NAV.sections),
        user: SHELL_USER,
        userLinks: SHELL_NAV.userLinks.map((key) => ({
            href: SHELL_PAGES[key].href,
            icon: SHELL_PAGES[key].icon,
            label: SHELL_PAGES[key].title,
        })),
        workspaces: SHELL_WORKSPACES,
    };
}
