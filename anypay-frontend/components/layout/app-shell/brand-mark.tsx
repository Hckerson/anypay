import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export function BrandMark({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                "bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4",
                className,
            )}
        >
            {children}
        </span>
    );
}
