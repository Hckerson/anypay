import {
    IconActivity,
    IconActivityHeartbeat,
    IconBook,
    IconChartLine,
    IconCreditCard,
    IconDashboard,
    IconFileText,
    IconHelpCircle,
    IconLayoutDashboard,
    IconLayoutRows,
    IconPackage,
    IconReport,
    IconRoute,
    IconSettings,
    IconShoppingCart,
    IconTag,
    IconTarget,
    IconUserCircle,
    IconUsers,
    IconWaveSine,
    IconWorld,
} from "@tabler/icons-react";
import type { ComponentType } from "react";
import type {
    NavSection,
    UserMenuLink,
    Workspace,
} from "@/lib/types/app-shell";
import type {
    ShellIcon,
    ShellNavSectionData,
    ShellUserLinkData,
    ShellWorkspaceData,
} from "@/lib/types/app-shell-01";

const SHELL_ICON_COMPONENTS: Record<ShellIcon, ComponentType> = {
    activity: IconActivity,
    activityHeartbeat: IconActivityHeartbeat,
    book: IconBook,
    chartLine: IconChartLine,
    creditCard: IconCreditCard,
    dashboard: IconDashboard,
    fileText: IconFileText,
    help: IconHelpCircle,
    layoutDashboard: IconLayoutDashboard,
    layoutRows: IconLayoutRows,
    package: IconPackage,
    report: IconReport,
    route: IconRoute,
    settings: IconSettings,
    shoppingCart: IconShoppingCart,
    tag: IconTag,
    target: IconTarget,
    userCircle: IconUserCircle,
    users: IconUsers,
    waveSine: IconWaveSine,
    world: IconWorld,
};

export const shellIcon = (key: ShellIcon) => {
    const Icon = SHELL_ICON_COMPONENTS[key];
    return <Icon />;
};

export const toNavSections = (sections: ShellNavSectionData[]): NavSection[] =>
    sections.map((section) => ({
        ...section,
        items: section.items.map((item) => ({
            ...item,
            icon: shellIcon(item.icon),
        })),
    }));

export const toUserLinks = (links: ShellUserLinkData[]): UserMenuLink[] =>
    links.map((link) => ({ ...link, icon: shellIcon(link.icon) }));

export const toWorkspaces = (workspaces: ShellWorkspaceData[]): Workspace[] =>
    workspaces.map((workspace) => ({
        ...workspace,
        logo: shellIcon(workspace.logo),
    }));
