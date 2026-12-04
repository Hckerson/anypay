"use client";

import {
    AppBreadcrumbs,
    AppHeader,
    NotificationsButton,
    PanelButton,
    SearchButton,
} from "@/components/layout/app-shell";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { Crumb } from "@/lib/types/app-shell";
import type { AppShell1Panel } from "@/lib/types/app-shell-01";

export interface AppShell1HeaderProps {
    breadcrumbs: Crumb[];
    notificationCount?: number;
    onNotificationsClick: () => void;
    onSearch?: () => void;
    panel?: AppShell1Panel;
    searchPlaceholder?: string;
}

export function AppShell1Header({
    breadcrumbs,
    notificationCount,
    onNotificationsClick,
    onSearch,
    panel,
    searchPlaceholder,
}: AppShell1HeaderProps) {
    return (
        <AppHeader>
            <SidebarTrigger className="-ml-1" />
            <Separator
                orientation="vertical"
                className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <AppBreadcrumbs items={breadcrumbs} />
            <div className="ml-auto flex items-center gap-2">
                {panel && panel.trigger !== "notifications" && (
                    <PanelButton
                        icon={panel.icon}
                        label={panel.label}
                        onOpenChange={panel.onOpenChange}
                        open={panel.open}
                        shortcut={panel.shortcut}
                    />
                )}
                {onSearch && (
                    <SearchButton
                        onOpen={onSearch}
                        placeholder={searchPlaceholder}
                    />
                )}
                {notificationCount !== undefined && (
                    <NotificationsButton
                        count={notificationCount}
                        onClick={onNotificationsClick}
                    />
                )}
            </div>
        </AppHeader>
    );
}
