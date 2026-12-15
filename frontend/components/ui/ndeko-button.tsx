"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { Button } from "@/components/ui/button";
import {
    NDEKO_BUTTON_SIZE,
    NDEKO_BUTTON_VARIANT,
    type NdekoButtonSize,
    type NdekoButtonVariant,
} from "@/lib/ui/ndeko";

type NdekoButtonProps = Omit<ButtonPrimitive.Props, "className"> & {
    href?: string;
    target?: string;
    rel?: string;
    variant?: NdekoButtonVariant | null;
    size?: NdekoButtonSize | null;
    className?: string;
};

export function NdekoButton({
    className,
    href,
    target,
    rel,
    variant,
    size,
    render,
    nativeButton,
    focusableWhenDisabled,
    disabled,
    ref,
    style,
    ...props
}: NdekoButtonProps) {
    const look = NDEKO_BUTTON_VARIANT[variant ?? "default"];
    const shared = {
        variant: look.variant,
        shape: look.shape,
        size: NDEKO_BUTTON_SIZE[size ?? "default"],
        ripple: false,
        className,
    } as const;
    if (href !== undefined) {
        return (
            <Button
                {...shared}
                ref={ref as never}
                style={style as never}
                render={<a href={href} target={target} rel={rel} />}
                {...props}
            />
        );
    }
    return (
        <Button
            {...shared}
            disabled={disabled}
            render={
                <ButtonPrimitive
                    ref={ref}
                    render={render}
                    nativeButton={nativeButton}
                    focusableWhenDisabled={focusableWhenDisabled}
                    disabled={disabled}
                    style={style}
                />
            }
            {...props}
        />
    );
}
