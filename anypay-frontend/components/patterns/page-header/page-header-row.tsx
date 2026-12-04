import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface PageHeaderRowProps {
    children: ReactNode;
    className?: string;
}

export function PageHeaderRow({ children, className }: PageHeaderRowProps) {
    return (
        <div
            className={cn(
                "flex flex-col gap-4 @2xl/page-header:flex-row @2xl/page-header:items-start @2xl/page-header:justify-between",
                className,
            )}
        >
            {children}
        </div>
    );
}
