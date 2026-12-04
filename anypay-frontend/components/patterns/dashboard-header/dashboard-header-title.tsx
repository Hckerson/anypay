import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export interface DashboardHeaderTitleProps {
    className?: string;
    description?: ReactNode;
    title: string;
}

export function DashboardHeaderTitle({
    className,
    description,
    title,
}: DashboardHeaderTitleProps) {
    return (
        <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            {description && (
                <p className="text-muted-foreground text-sm">{description}</p>
            )}
        </div>
    );
}
