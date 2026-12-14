"use client";

import { useId, type ComponentProps } from "react";
import {
    emptyStateDescriptionVariants,
    emptyStateLeading,
    emptyStateMediaVariants,
    emptyStateNoteVariants,
    emptyStateTitleVariants,
    emptyStateVariants,
    type EmptyStateVariant,
} from "@/lib/ui/empty-state";
import { EmptyStateContext, useEmptyState } from "@/lib/ui/empty-state-context";
import { cn } from "@/lib/utils/cn";

export type EmptyStateProps = ComponentProps<"section"> & { variant?: EmptyStateVariant };

export function EmptyState({
    variant = "card",
    children,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    ...props
}: EmptyStateProps) {
    const titleId = useId();

    return (
        <EmptyStateContext.Provider value={{ titleId, variant }}>
            <section
                data-slot="empty-state"
                data-variant={variant}
                className={cn(emptyStateVariants({ variant }), className)}
                {...props}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledby ?? (ariaLabel ? undefined : titleId)}
            >
                {children}
            </section>
        </EmptyStateContext.Provider>
    );
}

export function EmptyStateMedia({ children, className, ...props }: ComponentProps<"div">) {
    const { variant } = useEmptyState("EmptyStateMedia");

    return (
        <div data-slot="empty-state-media" className={cn(emptyStateMediaVariants({ variant }), className)} {...props}>
            {children}
        </div>
    );
}

export function EmptyStateContent({ children, className, ...props }: ComponentProps<"div">) {
    const { variant } = useEmptyState("EmptyStateContent");

    return (
        <div
            data-slot="empty-state-content"
            className={cn(
                "flex max-w-[48ch] min-w-0 flex-1 flex-col gap-4",
                emptyStateLeading(variant) ? "items-start text-start" : "items-center text-center",
                variant === "page" && "min-w-[min(100%,260px)]",
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export function EmptyStateHeader({ children, className, ...props }: ComponentProps<"header">) {
    return (
        <header data-slot="empty-state-header" className={cn("grid min-w-0 gap-1.5", className)} {...props}>
            {children}
        </header>
    );
}

export function EmptyStateTitle({ children, className, ...props }: ComponentProps<"h2">) {
    const context = useEmptyState("EmptyStateTitle");

    return (
        <h2
            data-slot="empty-state-title"
            className={cn(emptyStateTitleVariants({ variant: context.variant }), className)}
            {...props}
            id={context.titleId}
        >
            {children}
        </h2>
    );
}

export function EmptyStateDescription({ children, className, ...props }: ComponentProps<"p">) {
    const { variant } = useEmptyState("EmptyStateDescription");

    return (
        <p data-slot="empty-state-description" className={cn(emptyStateDescriptionVariants({ variant }), className)} {...props}>
            {children}
        </p>
    );
}

export function EmptyStateNote({ children, className, ...props }: ComponentProps<"p">) {
    useEmptyState("EmptyStateNote");

    return (
        <p data-slot="empty-state-note" className={cn(emptyStateNoteVariants(), className)} {...props}>
            {children}
        </p>
    );
}

export function EmptyStateActions({ children, className, ...props }: ComponentProps<"div">) {
    const { variant } = useEmptyState("EmptyStateActions");

    return (
        <div
            data-slot="empty-state-actions"
            className={cn("flex flex-wrap items-center gap-2", emptyStateLeading(variant) ? "justify-start" : "justify-center", className)}
            {...props}
        >
            {children}
        </div>
    );
}
