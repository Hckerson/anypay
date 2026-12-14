"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
import type { VariantProps } from "class-variance-authority";
import type * as React from "react";
import { INPUT_FIELD, INPUT_FILE, INPUT_SEARCH, inputVariants } from "@/lib/ui/input-variants";
import { cn } from "@/lib/utils/cn";

export type InputProps = Omit<InputPrimitive.Props & React.RefAttributes<HTMLInputElement>, "size" | "className"> &
    VariantProps<typeof inputVariants> & {
        className?: string;
        size?: VariantProps<typeof inputVariants>["size"] | number;
        startAddon?: React.ReactNode;
        unstyled?: boolean;
        nativeInput?: boolean;
        children?: React.ReactNode;
    };

export function Input({
    className,
    variant = "filled",
    shape = "pill",
    size = "default",
    startAddon,
    unstyled = false,
    nativeInput = false,
    style,
    children,
    ...props
}: InputProps): React.ReactElement {
    const variantSize = typeof size === "number" ? "default" : size;
    const htmlSize = typeof size === "number" ? size : undefined;
    const inputClassName = cn(
        INPUT_FIELD,
        props.type === "search" && INPUT_SEARCH,
        props.type === "file" && INPUT_FILE,
    );

    return (
        <span
            className={cn(!unstyled && inputVariants({ shape, size: variantSize, variant }), className) || undefined}
            data-shape={shape}
            data-size={variantSize}
            data-slot="input-control"
            data-variant={variant}
        >
            {startAddon && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none flex shrink-0 items-center justify-center"
                    data-slot="input-start-addon"
                >
                    {startAddon}
                </span>
            )}
            {nativeInput ? (
                <input
                    className={inputClassName}
                    data-slot="input"
                    size={htmlSize}
                    style={typeof style === "function" ? undefined : style}
                    {...props}
                />
            ) : (
                <InputPrimitive
                    className={inputClassName}
                    data-slot="input"
                    size={htmlSize}
                    style={style}
                    {...props}
                />
            )}
            {children}
        </span>
    );
}

export { InputPrimitive };
