import type * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
    [
        "relative inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-transparent font-medium tabular-nums",
        "data-disabled:opacity-disabled",
        "[&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    ],
    {
        defaultVariants: {
            size: "default",
            variant: "neutral",
        },
        variants: {
            size: {
                default: "h-6 min-w-6 px-2.5 text-xs leading-4",
                dot: "size-2 p-0",
                lg: "h-7 min-w-7 px-3 text-sm leading-5 [&_svg:not([class*='size-'])]:size-3.5",
                sm: "h-5 min-w-5 px-2 text-xs leading-4",
            },
            variant: {
                success: "bg-success-light text-success",
                warning: "bg-warning-light text-warning",
                info: "bg-info-light text-info",
                error: "bg-error-light text-error",
                neutral: "bg-background-muted text-text-secondary",
                highlight: "bg-highlight-light text-highlight",
                outline: "border-border bg-card text-foreground",
            },
        },
    },
);

const dotFill: Record<BadgeVariant, string> = {
    success: "bg-success",
    warning: "bg-warning",
    info: "bg-info",
    error: "bg-error",
    neutral: "bg-text-muted",
    highlight: "bg-highlight",
    outline: "bg-text-muted",
};

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

type BadgeBase = Omit<React.ComponentProps<"span">, "children"> & {
    variant?: BadgeVariant;
};

type BadgeProps =
    | (BadgeBase & {
          size?: "default" | "sm" | "lg";
          children: React.ReactNode;
      })
    | (BadgeBase & {
          size: "dot";
          "aria-label": string;
          children?: never;
      });

function Badge({
    className,
    variant = "neutral",
    size = "default",
    ...props
}: BadgeProps) {
    const isDot = size === "dot";

    return (
        <span
            data-slot="badge"
            data-size={size}
            data-variant={variant}
            role={isDot ? "img" : undefined}
            className={cn(
                badgeVariants({ size, variant }),
                isDot && dotFill[variant],
                className,
            )}
            {...props}
        />
    );
}

function BadgeAnchor({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="badge-anchor"
            className={cn(
                "relative inline-flex shrink-0",
                "*:data-[slot=badge]:absolute",
                "*:data-[slot=badge]:data-[size=dot]:-end-0.5 *:data-[slot=badge]:data-[size=dot]:-top-0.5",
                "*:data-[slot=badge]:not-data-[size=dot]:start-1/2 *:data-[slot=badge]:not-data-[size=dot]:-top-1.5 *:data-[slot=badge]:not-data-[size=dot]:ms-0.5",
                className,
            )}
            {...props}
        />
    );
}

export {
    Badge,
    BadgeAnchor,
    badgeVariants,
    type BadgeProps,
    type BadgeVariant,
};
