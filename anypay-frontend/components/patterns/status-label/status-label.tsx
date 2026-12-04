import type { StatusTone } from "@/lib/types/status-tone";
import { cn } from "@/lib/utils/cn";
import type { ComponentProps, ReactNode } from "react";

export const statusToneClasses: Record<StatusTone, string> = {
    bad: "text-error",
    good: "text-success",
    info: "text-info",
    neutral: "text-muted-foreground",
    warning: "text-warning",
};

export interface StatusLabelProps extends ComponentProps<"span"> {
    indicator?: ReactNode;
    tone: StatusTone;
    variant?: "badge" | "text";
}

export function StatusLabel({
    children,
    className,
    indicator,
    tone,
    variant = "badge",
    ...props
}: StatusLabelProps) {
    return (
        <span
            data-slot="status-label"
            data-tone={tone}
            data-variant={variant}
            className={cn(
                "font-medium whitespace-nowrap",
                variant === "badge"
                    ? "inline-flex h-fit w-fit items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0"
                    : "text-sm",
                statusToneClasses[tone],
                className,
            )}
            {...props}
        >
            {variant === "badge" &&
                (indicator ?? (
                    <span
                        aria-hidden
                        className="size-1.5 shrink-0 rounded-full bg-current"
                    />
                ))}
            {children}
        </span>
    );
}
