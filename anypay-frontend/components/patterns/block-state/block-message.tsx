import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface BlockMessageProps {
    action?: ReactNode;
    className?: string;
    description?: ReactNode;
    icon?: ReactNode;
    title: string;
    tone?: "default" | "error";
}

export function BlockMessage({
    action,
    className,
    description,
    icon,
    title,
    tone = "default",
}: BlockMessageProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center gap-3 px-6 py-10 text-center",
                className,
            )}
        >
            {icon && (
                <span
                    aria-hidden
                    className={cn(
                        "flex size-10 items-center justify-center rounded-full [&_svg]:size-5",
                        tone === "error"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-muted text-muted-foreground",
                    )}
                >
                    {icon}
                </span>
            )}
            <div className="flex max-w-xs flex-col gap-1">
                <p className="text-sm font-medium">{title}</p>
                {description && (
                    <p className="text-muted-foreground text-sm text-pretty">
                        {description}
                    </p>
                )}
            </div>
            {action}
        </div>
    );
}
