"use client";

import { SidebarLayoutBar } from "@/components/layout/app-shell/sidebar-layout-bar";
import { SidebarLayoutHead } from "@/components/layout/app-shell/sidebar-layout-head";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar";
import type { NavItem } from "@/lib/types/app-shell";
import type { ReactNode } from "react";

export interface SidebarLayoutProps {
    bar?: ReactNode;
    brand: ReactNode;
    children: ReactNode;
    content?: ReactNode;
    footer?: ReactNode;
    nav?: NavItem[];
    pathname: string;
}

export function SidebarLayout({
    bar,
    brand,
    children,
    content,
    footer,
    nav,
    pathname,
}: SidebarLayoutProps) {
    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarLayoutHead
                    brand={brand}
                    nav={nav}
                    pathname={pathname}
                />
                <SidebarContent>{content}</SidebarContent>
                {footer && <SidebarFooter>{footer}</SidebarFooter>}
            </Sidebar>
            <SidebarInset className="min-w-0">
                <SidebarLayoutBar>{bar}</SidebarLayoutBar>
                {children}
            </SidebarInset>
        </SidebarProvider>
    );
}
