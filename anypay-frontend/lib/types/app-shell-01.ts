import type { ReactNode } from "react";
import type { SHELL_ICONS, SHELL_PAGES } from "@/lib/shell/constants";
import type { AppUser, Crumb } from "@/lib/types/app-shell";

export interface AppShell1Panel {
    children: ReactNode;
    icon?: ReactNode;
    label: string;
    onOpenChange: (open: boolean) => void;
    open: boolean;
    shortcut?: string;
    trigger?: "button" | "notifications";
}

export type ShellIcon = (typeof SHELL_ICONS)[number];

export type ShellPageKey = keyof typeof SHELL_PAGES;

export interface ShellNavLinkData {
    badge?: number | string;
    href: string;
    icon: ShellIcon;
    title: string;
}

export interface ShellNavSectionData {
    items: ShellNavLinkData[];
    label?: string;
}

export interface ShellWorkspaceData {
    id: string;
    logo: ShellIcon;
    name: string;
    plan?: string;
}

export interface ShellUserLinkData {
    href: string;
    icon: ShellIcon;
    label: string;
}

export interface ShellNotification {
    at: Date;
    body: string;
    id: string;
    read: boolean;
    title: string;
}

export interface ShellData {
    notifications: ShellNotification[];
    now: Date;
    secondarySections: ShellNavSectionData[];
    sections: ShellNavSectionData[];
    user: AppUser;
    userLinks: ShellUserLinkData[];
    workspaces: ShellWorkspaceData[];
}

export interface ShellExampleData {
    breadcrumbs: Crumb[];
    notificationCount: number;
    pathname: string;
    sections: ShellNavSectionData[];
    user: AppUser;
    userLinks: ShellUserLinkData[];
    workspaces: ShellWorkspaceData[];
}
