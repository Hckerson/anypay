"use client";

import { AppNavGroupItem } from "@/components/layout/app-shell/app-nav-group-item";
import { isActiveHref } from "@/components/layout/app-shell/is-active-href";
import { useCloseMobileSidebar } from "@/components/layout/app-shell/use-close-mobile-sidebar";
import { useRailTooltip } from "@/components/layout/app-shell/use-rail-tooltip";
import { Link } from "@/components/patterns/link";
import { renderTag } from "@/components/patterns/tag";
import {
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { NavItem } from "@/lib/types/app-shell";

export function AppNavItem({
    item,
    pathname,
}: {
    item: NavItem;
    pathname: string;
}) {
    const closeMobile = useCloseMobileSidebar();
    const railTooltip = useRailTooltip();

    if (!item.href && item.onSelect) {
        const { onSelect } = item;
        return (
            <SidebarMenuItem>
                <SidebarMenuButton
                    tooltip={railTooltip(item.title)}
                    onClick={() => {
                        closeMobile();
                        onSelect();
                    }}
                >
                    {item.icon}
                    <span>{item.title}</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        );
    }

    if (item.items?.length) {
        return (
            <AppNavGroupItem
                item={item}
                items={item.items}
                pathname={pathname}
            />
        );
    }

    const active = item.href !== undefined && isActiveHref(item.href, pathname);
    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                isActive={active}
                tooltip={railTooltip(item.title)}
                render={
                    <Link
                        href={item.href}
                        aria-current={
                            item.href === pathname ? "page" : undefined
                        }
                        onClick={closeMobile}
                    />
                }
            >
                {item.icon}
                <span>{item.title}</span>
            </SidebarMenuButton>
            {item.badge !== undefined && (
                <SidebarMenuBadge>{renderTag(item.badge)}</SidebarMenuBadge>
            )}
        </SidebarMenuItem>
    );
}
