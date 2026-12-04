"use client";

import { AppNavItem } from "@/components/layout/app-shell/app-nav-item";
import type { SidebarLayoutProps } from "@/components/layout/app-shell/sidebar-layout";
import {
    SidebarHeader,
    SidebarMenu,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export function SidebarLayoutHead({
    brand,
    nav,
    pathname,
}: Pick<SidebarLayoutProps, "brand" | "nav" | "pathname">) {
    return (
        <SidebarHeader>
            <div className="flex h-10 items-center justify-between gap-2 ps-2">
                {brand}
                <SidebarTrigger className="max-md:hidden" />
            </div>
            {nav && (
                <TooltipProvider>
                    <SidebarMenu>
                        {nav.map((item) => (
                            <AppNavItem
                                key={item.title}
                                item={item}
                                pathname={pathname}
                            />
                        ))}
                    </SidebarMenu>
                </TooltipProvider>
            )}
        </SidebarHeader>
    );
}
