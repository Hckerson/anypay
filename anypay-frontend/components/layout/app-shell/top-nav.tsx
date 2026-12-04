"use client";

import { isActiveHref } from "@/components/layout/app-shell/is-active-href";
import { TabLinks } from "@/components/patterns/page-header";
import { APP_NAV_LABEL } from "@/lib/app-shell/constants";
import type { NavLink } from "@/lib/types/app-shell";
import { cn } from "@/lib/utils/cn";

export interface TopNavProps {
    className?: string;
    items: NavLink[];
    pathname: string;
    variant?: "line" | "pill";
}

export function TopNav({ className, items, pathname, variant }: TopNavProps) {
    return (
        <nav
            aria-label={APP_NAV_LABEL}
            className={cn("min-w-0 flex-1", className)}
        >
            <TabLinks
                items={items}
                pathname={pathname}
                isActive={(href) => isActiveHref(href, pathname)}
                variant={variant}
            />
        </nav>
    );
}
