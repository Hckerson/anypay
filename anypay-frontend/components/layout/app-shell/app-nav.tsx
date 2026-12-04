"use client";

import { AppNavItem } from "@/components/layout/app-shell/app-nav-item";
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { NavSection } from "@/lib/types/app-shell";

export interface AppNavProps {
    className?: string;
    pathname: string;
    sections: NavSection[];
}

export function AppNav({ className, pathname, sections }: AppNavProps) {
    return (
        <TooltipProvider>
            {sections.map((section, index) => (
                <SidebarGroup
                    key={section.label ?? index}
                    className={className}
                >
                    {section.label && (
                        <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
                    )}
                    <SidebarMenu>
                        {section.items.map((item) => (
                            <AppNavItem
                                key={item.title}
                                item={item}
                                pathname={pathname}
                            />
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </TooltipProvider>
    );
}
