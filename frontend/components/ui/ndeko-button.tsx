"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { isValidElement } from "react";
import { Button } from "@/components/ui/button";
import { NDEKO_BUTTON_SIZE, NDEKO_BUTTON_VARIANT, type NdekoButtonSize, type NdekoButtonVariant } from "@/lib/ui/ndeko";

type NdekoButtonProps = Omit<ButtonPrimitive.Props, "className"> & {
    variant?: NdekoButtonVariant | null;
    size?: NdekoButtonSize | null;
    className?: string;
};

const LINK_ROLE = { role: "link" } as const;

const NO_ROLE = {};

function rendersLink(render: ButtonPrimitive.Props["render"]) {
    if (!isValidElement<{ href?: unknown }>(render)) return false;
    return render.props.href !== undefined;
}

function defaultRoleOf(render: ButtonPrimitive.Props["render"]) {
    return rendersLink(render) ? LINK_ROLE : NO_ROLE;
}

export function NdekoButton({ className, variant, size, render, nativeButton, focusableWhenDisabled, disabled, ref, style, ...props }: NdekoButtonProps) {
    const look = NDEKO_BUTTON_VARIANT[variant ?? "default"];
    return (
        <Button
            variant={look.variant}
            shape={look.shape}
            size={NDEKO_BUTTON_SIZE[size ?? "default"]}
            ripple={false}
            disabled={disabled}
            className={className}
            render={
                <ButtonPrimitive
                    ref={ref}
                    render={render}
                    nativeButton={nativeButton}
                    focusableWhenDisabled={focusableWhenDisabled}
                    disabled={disabled}
                    style={style}
                    {...defaultRoleOf(render)}
                />
            }
            {...props}
        />
    );
}
