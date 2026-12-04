"use client";

import * as React from "react";
import { IconLayoutSidebar } from "@tabler/icons-react";
import { cn } from "@/lib/utils/cn";
import { useSidebar } from "@/lib/sidebar/context";
import { SIDEBAR_TOGGLE_LABEL } from "@/lib/sidebar/constants";
import { Button } from "@/components/ui/button";

function SidebarTrigger({
    className,
    onClick,
    ...props
}: React.ComponentProps<typeof Button>) {
    const { toggleSidebar } = useSidebar();

    return (
        <Button
            data-sidebar="trigger"
            data-slot="sidebar-trigger"
            variant="ghost"
            size="icon-sm"
            className={cn(className)}
            onClick={(event) => {
                onClick?.(event);
                toggleSidebar();
            }}
            {...props}
        >
            <IconLayoutSidebar className="cn-rtl-flip" />
            <span className="sr-only">{SIDEBAR_TOGGLE_LABEL}</span>
        </Button>
    );
}

export { SidebarTrigger };
