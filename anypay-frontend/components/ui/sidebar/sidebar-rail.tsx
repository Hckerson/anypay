"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { useSidebar } from "@/lib/sidebar/context";
import { SIDEBAR_TOGGLE_LABEL } from "@/lib/sidebar/constants";

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
    const { toggleSidebar } = useSidebar();

    return (
        <button
            data-sidebar="rail"
            data-slot="sidebar-rail"
            aria-label={SIDEBAR_TOGGLE_LABEL}
            tabIndex={-1}
            onClick={toggleSidebar}
            title={SIDEBAR_TOGGLE_LABEL}
            className={cn(
                "hover:after:bg-sidebar-border absolute inset-y-0 z-(--z-indices-fixed) hidden w-4 transition-[translate,background-color] duration-(--durations-fast) ease-(--timing-functions-linear) group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:start-1/2 after:w-0.5 sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
                "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
                "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
                "hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full",
                "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
                "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
                className,
            )}
            {...props}
        />
    );
}

export { SidebarRail };
