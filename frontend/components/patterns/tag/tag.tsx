import { formatNumber } from "@/lib/format";
import type { StatusTone } from "@/lib/types/status-tone";
import { cn } from "@/lib/utils/cn";
import type { ComponentProps, ReactNode } from "react";

export const tagToneClasses: Record<StatusTone, string> = {
    bad: "bg-error/5 text-error dark:bg-error/10",
    good: "bg-success/5 text-success dark:bg-success/10",
    info: "bg-info/5 text-info dark:bg-info/10",
    neutral: "text-foreground/70 bg-current/10",
    warning: "bg-warning/5 text-warning dark:bg-warning/10",
};

export interface TagProps extends ComponentProps<"span"> {
    indicator?: ReactNode;
    tone?: StatusTone;
}

export function Tag({
    children,
    className,
    indicator,
    tone = "neutral",
    ...props
}: TagProps) {
    return (
        <span
            data-slot="tag"
            data-tone={tone}
            className={cn(
                "inline-flex h-5 min-w-5 shrink-0 items-center justify-center gap-1 rounded-md px-1.5 text-xs font-medium whitespace-nowrap tabular-nums",
                tagToneClasses[tone],
                className,
            )}
            {...props}
        >
            {indicator}
            {children}
        </span>
    );
}

export function renderTag(badge: ReactNode) {
    if (typeof badge === "number") return <Tag>{formatNumber(badge)}</Tag>;
    if (typeof badge === "string") return <Tag>{badge}</Tag>;
    return badge;
}
