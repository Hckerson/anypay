"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { AppShell1 } from "@/components/layout/app-shell-01";
import { dashboardCrumbs } from "@/components/layout/dashboard-crumbs";
import { NotificationsPanel } from "@/components/layout/notifications-panel";
import {
    toNavSections,
    toUserLinks,
    toWorkspaces,
} from "@/components/layout/shell-icons";
import { SkipLink } from "@/components/layout/skip-link";
import { LinkProvider } from "@/components/patterns/link";
import { LOGIN_ROUTE, MAIN_CONTENT_ID } from "@/lib/constants";
import { useLogout } from "@/lib/hooks/use-logout";
import { useRouteFocus } from "@/lib/hooks/use-route-focus";
import { useTheme } from "@/lib/hooks/use-theme";
import { NOTIFICATIONS_COPY } from "@/lib/shell/constants";
import type { ShellData } from "@/lib/types/app-shell-01";

export interface DashboardShellProps {
    children: ReactNode;
    data: ShellData;
    defaultOpen: boolean;
}

export function DashboardShell({
    children,
    data,
    defaultOpen,
}: DashboardShellProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const logout = useLogout();
    const [workspaceId, setWorkspaceId] = useState(
        data.workspaces[0]?.id ?? "",
    );
    const [notifications, setNotifications] = useState(data.notifications);
    const [panelOpen, setPanelOpen] = useState(false);
    useRouteFocus(pathname, MAIN_CONTENT_ID);

    const workspace =
        data.workspaces.find((item) => item.id === workspaceId) ??
        data.workspaces[0];
    const signOut = () =>
        logout.mutate(undefined, {
            onSuccess: () => router.replace(LOGIN_ROUTE),
        });
    const markAllRead = () =>
        setNotifications((items) =>
            items.map((item) => ({ ...item, read: true })),
        );

    return (
        <LinkProvider component={NextLink} navigate={router.push}>
            <SkipLink />
            <AppShell1
                breadcrumbs={dashboardCrumbs(pathname, workspace?.name ?? "")}
                defaultOpen={defaultOpen}
                notificationCount={
                    notifications.filter((item) => !item.read).length
                }
                onNotificationsClick={() => setPanelOpen((open) => !open)}
                onSignOut={signOut}
                onWorkspaceChange={setWorkspaceId}
                panel={{
                    children: (
                        <NotificationsPanel
                            notifications={notifications}
                            now={data.now}
                            onClose={() => setPanelOpen(false)}
                            onMarkAllRead={markAllRead}
                        />
                    ),
                    label: NOTIFICATIONS_COPY.title,
                    onOpenChange: setPanelOpen,
                    open: panelOpen,
                    trigger: "notifications",
                }}
                pathname={pathname}
                secondarySections={toNavSections(data.secondarySections)}
                sections={toNavSections(data.sections)}
                theme={{ onValueChange: setTheme, value: theme }}
                user={data.user}
                userLinks={toUserLinks(data.userLinks)}
                workspaceId={workspaceId}
                workspaces={toWorkspaces(data.workspaces)}
            >
                {children}
            </AppShell1>
        </LinkProvider>
    );
}
