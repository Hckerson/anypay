"use client";

import { BrandMark } from "@/components/layout/app-shell/brand-mark";
import { useCloseMobileSidebar } from "@/components/layout/app-shell/use-close-mobile-sidebar";
import { Link } from "@/components/patterns/link";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { ReactNode } from "react";

export interface AppBrandProps {
    description?: ReactNode;
    href: string;
    logo: ReactNode;
    name: string;
}

export function AppBrand({ description, href, logo, name }: AppBrandProps) {
    const closeMobile = useCloseMobileSidebar();
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton
                    size="lg"
                    render={<Link href={href} onClick={closeMobile} />}
                >
                    <BrandMark>{logo}</BrandMark>
                    <span className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">{name}</span>
                        {description && (
                            <span className="truncate text-xs">
                                {description}
                            </span>
                        )}
                    </span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
