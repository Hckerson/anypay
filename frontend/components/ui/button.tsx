"use client";

import type { ReactNode } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import { Spinner } from "@/components/ui/spinner";
import {
    buttonVariants,
} from "@/components/ui/button-variants";
import { cn } from "@/lib/utils/cn";

const buttonContentLayout =
    "inline-flex w-full items-center [justify-content:inherit] gap-[inherit]";

export type ButtonProps = BaseButton.Props &
    Omit<VariantProps<typeof buttonVariants>, "iconStart" | "iconEnd"> & {
        loading?: boolean;
        iconStart?: ReactNode;
        iconEnd?: ReactNode;
    };

export function Button({
    className,
    emphasis = "strong",
    tone = "accent",
    size = "md",
    loading,
    children,
    disabled,
    focusableWhenDisabled,
    iconStart,
    iconEnd,
    ...props
}: ButtonProps) {
    const content = (
        <>
            {iconStart}
            <span className="[text-box:trim-both_cap_alphabetic]">
                {children}
            </span>
            {iconEnd}
        </>
    );

    return (
        <BaseButton
            data-slot="button"
            data-emphasis={emphasis}
            data-tone={tone}
            data-size={size}
            className={cn(
                buttonVariants({
                    emphasis,
                    tone,
                    size,
                    iconStart: !!iconStart,
                    iconEnd: !!iconEnd,
                }),
                className,
            )}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            {...props}
            focusableWhenDisabled={focusableWhenDisabled ?? loading}
        >
            <span
                data-slot="button-content"
                className={cn("relative", buttonContentLayout)}
            >
                {loading ? (
                    <>
                        <span className={cn(buttonContentLayout, "opacity-0")}>
                            {content}
                        </span>
                        <span
                            aria-hidden
                            className="absolute inset-0 flex items-center justify-center"
                        >
                            <Spinner size={size === "sm" ? "sm" : "md"} />
                        </span>
                    </>
                ) : (
                    content
                )}
            </span>
        </BaseButton>
    );
}

export { buttonVariants };
