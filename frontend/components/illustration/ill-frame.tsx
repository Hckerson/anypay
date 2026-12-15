import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type IllFrameProps = {
    viewBox: string;
    title: string;
    decorative?: boolean;
    stage?: boolean;
    className?: string;
    children: ReactNode;
};

export function IllFrame({
    viewBox,
    title,
    decorative = true,
    stage = false,
    className,
    children,
}: IllFrameProps) {
    return (
        <svg
            viewBox={viewBox}
            focusable="false"
            aria-hidden={decorative ? true : undefined}
            role={decorative ? undefined : "img"}
            aria-label={decorative ? undefined : title}
            className={cn("ill w-full", stage && "ill-stage", className)}
        >
            <title>{title}</title>
            {children}
        </svg>
    );
}
