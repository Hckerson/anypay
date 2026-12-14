"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { buttonVariants, morphClasses, tautSize } from "@/lib/ui/button-variants";
import {
    EMPTY_STATE_BUTTON_VARIANT,
    emptyStateActionVariants,
    type EmptyStateActionEmphasis,
} from "@/lib/ui/empty-state";
import { useEmptyState } from "@/lib/ui/empty-state-context";
import { cn } from "@/lib/utils/cn";

type Appearance = { emphasis?: EmptyStateActionEmphasis };

type ButtonAction = Omit<ComponentProps<"button">, "type"> & Appearance & { href?: undefined; type?: "button" | "submit" | "reset" };

type LinkAction = ComponentProps<"a"> & Appearance & { href: string };

export type EmptyStateActionProps = ButtonAction | LinkAction;

export function EmptyStateAction({ emphasis = "primary", className, ...props }: EmptyStateActionProps) {
    const { variant } = useEmptyState("EmptyStateAction");
    const actionClassName = emptyStateActionVariants({ variant, emphasis });
    const buttonVariant = EMPTY_STATE_BUTTON_VARIANT[emphasis];

    if (typeof props.href === "string") {
        const link = props as LinkAction;
        return (
            <a
                data-slot="empty-state-action"
                {...link}
                className={cn(
                    buttonVariants({ variant: buttonVariant }),
                    tautSize({ size: "xs" }),
                    morphClasses({ press: false, radius: "full" }),
                    actionClassName,
                    className,
                )}
            />
        );
    }

    const { type = "button", ...buttonProps } = props as ButtonAction;
    return (
        <Button
            data-slot="empty-state-action"
            variant={buttonVariant}
            size="xs"
            {...buttonProps}
            type={type}
            className={cn(actionClassName, className)}
        />
    );
}
