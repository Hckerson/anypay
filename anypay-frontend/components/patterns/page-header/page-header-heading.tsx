import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface PageHeaderHeadingProps {
    badge?: ReactNode;
    className?: string;
    description?: ReactNode;
    media?: ReactNode;
    title: ReactNode;
    wrap?: boolean;
}

export function PageHeaderHeading({
    badge,
    className,
    description,
    media,
    title,
    wrap = false,
}: PageHeaderHeadingProps) {
    return (
        <div className={cn("flex min-w-0 items-start gap-3", className)}>
            {media}
            <div className="flex min-w-0 flex-col gap-0.5">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h1
                        className={cn(
                            "text-2xl font-semibold tracking-tight",
                            wrap ? "text-balance break-words" : "truncate",
                        )}
                    >
                        {title}
                    </h1>
                    {badge}
                </div>
                {description && (
                    <p className="text-muted-foreground text-sm text-pretty">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}
