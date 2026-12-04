import { cn } from "@/lib/utils/cn";
import { IconArrowDown, IconArrowUp } from "@tabler/icons-react";
import type { ComponentProps } from "react";

export interface ChangeAmountProps extends ComponentProps<"span"> {
    change: number;
}

export function ChangeAmount({
    change,
    children,
    className,
    ...props
}: ChangeAmountProps) {
    if (change === 0) {
        return (
            <span data-slot="change-amount" className={className} {...props}>
                No change
            </span>
        );
    }

    return (
        <span
            data-slot="change-amount"
            className={cn(
                "inline-flex items-baseline gap-0.5 [&_svg]:size-3.5 [&_svg]:self-center",
                className,
            )}
            {...props}
        >
            {change > 0 ? (
                <IconArrowUp aria-hidden />
            ) : (
                <IconArrowDown aria-hidden />
            )}
            <span className="sr-only">{change > 0 ? "Up" : "Down"} </span>
            {children}
        </span>
    );
}
