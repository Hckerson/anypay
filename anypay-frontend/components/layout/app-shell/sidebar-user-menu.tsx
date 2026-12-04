"use client";

import { useCloseMobileSidebar } from "@/components/layout/app-shell/use-close-mobile-sidebar";
import { useRailTooltip } from "@/components/layout/app-shell/use-rail-tooltip";
import { UserAvatar } from "@/components/layout/app-shell/user-avatar";
import type { UserMenuProps } from "@/components/layout/app-shell/user-menu";
import { UserMenuItems } from "@/components/layout/app-shell/user-menu-items";
import { UserSummary } from "@/components/layout/app-shell/user-summary";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";
import { IconSelector } from "@tabler/icons-react";

export function SidebarUserMenu({
    className,
    ...props
}: UserMenuProps & { className?: string }) {
    const { isMobile } = useSidebar();
    const closeMobile = useCloseMobileSidebar();
    const railTooltip = useRailTooltip();
    return (
        <TooltipProvider>
            <SidebarMenu>
                <SidebarMenuItem>
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <SidebarMenuButton
                                    size="lg"
                                    tooltip={railTooltip(props.user.name)}
                                    className={cn(
                                        "aria-expanded:bg-muted",
                                        className,
                                    )}
                                />
                            }
                        >
                            <UserAvatar user={props.user} />
                            <UserSummary user={props.user} />
                            <IconSelector className="ml-auto" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            className="min-w-56"
                            align="end"
                            side={isMobile ? "bottom" : "right"}
                        >
                            <UserMenuItems
                                {...props}
                                onNavigate={closeMobile}
                            />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </SidebarMenuItem>
            </SidebarMenu>
        </TooltipProvider>
    );
}
