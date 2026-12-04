"use client";

import {
    AppNav,
    AppPanel,
    SidebarUserMenu,
    WorkspaceSwitcher,
} from "@/components/layout/app-shell";
import { AppShell1Header } from "@/components/layout/app-shell-01/app-shell1-header";
import { PagePlaceholder } from "@/components/layout/app-shell-01/page-placeholder";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar";
import { MAIN_CONTENT_ID } from "@/lib/constants";
import type {
    AppUser,
    Crumb,
    NavSection,
    ThemeChoice,
    UserMenuLink,
    Workspace,
} from "@/lib/types/app-shell";
import type { AppShell1Panel } from "@/lib/types/app-shell-01";
import { type ReactNode, useState } from "react";

export interface AppShell1Props {
    banner?: ReactNode;
    breadcrumbs: Crumb[];
    children?: ReactNode;
    defaultOpen?: boolean;
    notificationCount?: number;
    onCreateWorkspace?: () => void;
    onNotificationsClick?: () => void;
    onSearch?: () => void;
    onSignOut?: () => void;
    onWorkspaceChange?: (id: string) => void;
    panel?: AppShell1Panel;
    pathname: string;
    searchPlaceholder?: string;
    secondarySections?: NavSection[];
    sections: NavSection[];
    theme?: ThemeChoice;
    user: AppUser;
    userLinks: UserMenuLink[];
    workspaceId?: string;
    workspaces: Workspace[];
}

export const AppShell1 = (props: AppShell1Props) => {
    const {
        banner,
        breadcrumbs,
        children,
        defaultOpen,
        notificationCount,
        onCreateWorkspace,
        onNotificationsClick = () => {},
        onSearch,
        onSignOut = () => {},
        onWorkspaceChange,
        panel,
        pathname,
        searchPlaceholder,
        secondarySections,
        sections,
        theme,
        user,
        userLinks,
        workspaceId,
        workspaces,
    } = props;
    const [chosen, setChosen] = useState(workspaces[0]?.id ?? "");

    return (
        <SidebarProvider defaultOpen={defaultOpen}>
            <Sidebar>
                <SidebarHeader>
                    <WorkspaceSwitcher
                        onCreate={onCreateWorkspace}
                        onValueChange={onWorkspaceChange ?? setChosen}
                        value={workspaceId ?? chosen}
                        workspaces={workspaces}
                    />
                </SidebarHeader>
                <SidebarContent>
                    <AppNav pathname={pathname} sections={sections} />
                    {secondarySections && (
                        <AppNav
                            className="mt-auto"
                            pathname={pathname}
                            sections={secondarySections}
                        />
                    )}
                </SidebarContent>
                <SidebarFooter>
                    <SidebarUserMenu
                        links={userLinks}
                        onSignOut={onSignOut}
                        theme={theme}
                        user={user}
                    />
                </SidebarFooter>
            </Sidebar>
            <SidebarInset
                id={MAIN_CONTENT_ID}
                tabIndex={-1}
                className="min-w-0"
            >
                <AppShell1Header
                    breadcrumbs={breadcrumbs}
                    notificationCount={notificationCount}
                    onNotificationsClick={onNotificationsClick}
                    onSearch={onSearch}
                    panel={panel}
                    searchPlaceholder={searchPlaceholder}
                />
                {banner}
                <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
                    {children ?? <PagePlaceholder />}
                </div>
            </SidebarInset>
            {panel && (
                <AppPanel
                    label={panel.label}
                    onOpenChange={panel.onOpenChange}
                    open={panel.open}
                >
                    {panel.children}
                </AppPanel>
            )}
        </SidebarProvider>
    );
};
