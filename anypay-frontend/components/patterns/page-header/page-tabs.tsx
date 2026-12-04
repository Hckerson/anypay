"use client";

import { TabLinks } from "@/components/patterns/page-header/tab-links";
import type { PageTab } from "@/lib/types/page-header";
import { cn } from "@/lib/utils/cn";

export interface PageTabsProps {
    className?: string;
    items: PageTab[];
    label?: string;
    pathname: string;
}

export function PageTabs({
    className,
    items,
    label = "Sections",
    pathname,
}: PageTabsProps) {
    return (
        <nav aria-label={label} className={cn("border-b", className)}>
            <TabLinks items={items} pathname={pathname} />
        </nav>
    );
}
