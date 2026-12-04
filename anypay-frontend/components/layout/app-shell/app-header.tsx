import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface AppHeaderProps {
    children: ReactNode;
    className?: string;
}

export function AppHeader({ children, className }: AppHeaderProps) {
    return (
        <header
            className={cn(
                "bg-background h-header [html:has(&)]:scroll-pt-header sticky top-0 z-(--z-indices-sticky) flex shrink-0 items-center gap-2 border-b px-4",
                className,
            )}
        >
            {children}
        </header>
    );
}
