import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface PageHeaderProps {
    children: ReactNode;
    className?: string;
}

export function PageHeader({ children, className }: PageHeaderProps) {
    return (
        <header
            className={cn(
                "@container/page-header flex flex-col gap-4",
                className,
            )}
        >
            {children}
        </header>
    );
}
