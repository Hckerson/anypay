"use client";

import { AppHeader } from "@/components/layout/app-shell/app-header";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export function SidebarLayoutBar({ children }: { children: ReactNode }) {
    const { state } = useSidebar();
    return (
        <AppHeader className="border-b-0">
            <SidebarTrigger
                className={cn("-ml-1", state === "expanded" && "md:hidden")}
            />
            {children}
        </AppHeader>
    );
}
