import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface PageHeaderActionsProps {
    children: ReactNode;
    className?: string;
}

export function PageHeaderActions({
    children,
    className,
}: PageHeaderActionsProps) {
    return (
        <div
            className={cn(
                "flex shrink-0 flex-wrap items-center gap-2",
                className,
            )}
        >
            {children}
        </div>
    );
}
