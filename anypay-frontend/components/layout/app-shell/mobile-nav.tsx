"use client";

import { MobileNavLinks } from "@/components/layout/app-shell/mobile-nav-links";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { APP_NAV_LABEL } from "@/lib/app-shell/constants";
import type { NavLink } from "@/lib/types/app-shell";
import { IconMenu2 } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";

export interface MobileNavProps {
    className?: string;
    items: NavLink[];
    pathname: string;
    title: ReactNode;
}

export function MobileNav({
    className,
    items,
    pathname,
    title,
}: MobileNavProps) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button
                variant="secondary"
                size="icon-sm"
                aria-label="Open menu"
                aria-expanded={open}
                className={className}
                onClick={() => setOpen(true)}
            >
                <IconMenu2 />
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetContent side="left">
                    <SheetHeader>
                        <SheetTitle className="flex items-center gap-2">
                            {title}
                        </SheetTitle>
                    </SheetHeader>
                    <nav
                        aria-label={APP_NAV_LABEL}
                        className="min-h-0 flex-1 [scrollbar-width:thin] overflow-y-auto px-2 pb-4"
                    >
                        <MobileNavLinks
                            items={items}
                            onNavigate={() => setOpen(false)}
                            pathname={pathname}
                        />
                    </nav>
                </SheetContent>
            </Sheet>
        </>
    );
}
