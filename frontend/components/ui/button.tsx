"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Ripple } from "@/components/ui/ripple";
import { buttonVariants, type MorphShape, morphClasses, morphRadius, tautSize } from "@/lib/ui/button-variants";
import { LOADING_LABEL } from "@/lib/site/constants";
import { cn } from "@/lib/utils/cn";

export type ButtonProps = useRender.ComponentProps<"button"> & {
    variant?: VariantProps<typeof buttonVariants>["variant"];
    size?: VariantProps<typeof tautSize>["size"];
    width?: VariantProps<typeof tautSize>["width"];
    shape?: MorphShape;
    morph?: boolean;
    loading?: boolean;
    selected?: boolean;
    ripple?: boolean;
    underlay?: ReactNode;
};

export function Button({
    className,
    variant = "default",
    size = "default",
    width,
    shape = "round",
    morph = false,
    render,
    children,
    loading = false,
    selected,
    ripple = true,
    underlay,
    disabled: disabledProp,
    ...props
}: ButtonProps): ReactElement {
    const isDisabled = Boolean(loading || disabledProp);
    const hasRenderChildren = isValidElement<{ children?: ReactNode }>(render) && render.props.children !== undefined;
    const resolvedRender = hasRenderChildren ? cloneElement(render, { children: undefined }) : render;
    const resolvedChildren = children ?? (hasRenderChildren ? render.props.children : undefined);

    const defaultProps = {
        children: (
            <>
                {ripple ? <Ripple disabled={isDisabled} /> : null}
                {underlay}
                <span className="relative z-10 inline-flex items-center justify-center [gap:inherit]">
                    {resolvedChildren}
                </span>
                {loading ? (
                    <span aria-hidden="true" className="button-progress z-20" data-slot="button-loading-indicator" />
                ) : null}
                {loading ? (
                    <span role="status" className="sr-only">
                        {LOADING_LABEL}
                    </span>
                ) : null}
            </>
        ),
        className: cn(
            buttonVariants({ variant }),
            tautSize({ size, width }),
            morphClasses({ press: morph, radius: morphRadius(shape, selected, morph) }),
            className,
        ),
        "aria-disabled": isDisabled || undefined,
        "aria-busy": loading || undefined,
        "aria-pressed": selected,
        "data-disabled": isDisabled ? "" : undefined,
        "data-loading": loading ? "" : undefined,
        "data-selected": selected === undefined ? undefined : selected ? "true" : "false",
        "data-size": size,
        "data-slot": "button",
        "data-variant": variant,
        disabled: resolvedRender ? undefined : isDisabled,
        type: (resolvedRender ? undefined : "button") as "button" | undefined,
    };

    return useRender({ defaultTagName: "button", props: mergeProps<"button">(defaultProps, props), render: resolvedRender });
}
