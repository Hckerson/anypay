"use client";

import { useSidebar } from "@/components/ui/sidebar";

export function useRailTooltip() {
    const { isMobile } = useSidebar();
    return (label: string) => (isMobile ? undefined : label);
}
