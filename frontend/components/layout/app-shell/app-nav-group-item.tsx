"use client";

import { isActiveHref } from "@/components/layout/app-shell/is-active-href";
import { useCloseMobileSidebar } from "@/components/layout/app-shell/use-close-mobile-sidebar";
import { useRailTooltip } from "@/components/layout/app-shell/use-rail-tooltip";
import { Link } from "@/components/patterns/link";
import { renderTag } from "@/components/patterns/tag";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    useSidebar,
} from "@/components/ui/sidebar";
import type { NavItem, NavLink } from "@/lib/types/app-shell";
import { IconChevronRight } from "@tabler/icons-react";
import { useState } from "react";

export function AppNavGroupItem({
    item,
    items,
    pathname,
}: {
    item: NavItem;
    items: NavLink[];
    pathname: string;
}) {
    const { setOpen, state } = useSidebar();
    const closeMobile = useCloseMobileSidebar();
    const railTooltip = useRailTooltip();
    const childActive = items.some((child) =>
        isActiveHref(child.href, pathname),
    );
    const [expanded, setExpanded] = useState(childActive);
    const [wasChildActive, setWasChildActive] = useState(childActive);
    if (childActive !== wasChildActive) {
        setWasChildActive(childActive);
        if (childActive) setExpanded(true);
    }

    return (
        <Collapsible
            open={expanded}
            onOpenChange={setExpanded}
            className="group/collapsible"
            render={<SidebarMenuItem />}
        >
            <CollapsibleTrigger
                render={
                    <SidebarMenuButton
                        tooltip={railTooltip(item.title)}
                        onClick={() => state === "collapsed" && setOpen(true)}
                    />
                }
            >
                {item.icon}
                <span>{item.title}</span>
                <IconChevronRight className="ml-auto transition-[rotate] duration-(--durations-normal) ease-(--timing-functions-out) group-data-open/collapsible:rotate-90" />
            </CollapsibleTrigger>
            <CollapsibleContent>
                <SidebarMenuSub>
                    {items.map((child) => (
                        <SidebarMenuSubItem key={child.href}>
                            <SidebarMenuSubButton
                                render={
                                    <Link
                                        href={child.href}
                                        onClick={closeMobile}
                                    />
                                }
                                isActive={isActiveHref(child.href, pathname)}
                                aria-current={
                                    child.href === pathname ? "page" : undefined
                                }
                            >
                                <span>{child.title}</span>
                                {child.badge !== undefined && (
                                    <span className="ml-auto flex">
                                        {renderTag(child.badge)}
                                    </span>
                                )}
                            </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                    ))}
                </SidebarMenuSub>
            </CollapsibleContent>
        </Collapsible>
    );
}
