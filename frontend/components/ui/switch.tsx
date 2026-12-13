"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";
import { type SwitchVariants, switchThumbVariants, switchVariants } from "@/lib/ui/switch-variants";
import { cn } from "@/lib/utils/cn";

export type SwitchProps = React.ComponentProps<typeof BaseSwitch.Root> & SwitchVariants;

type SwitchVisualProps = Omit<useRender.ComponentProps<"span">, "children"> & SwitchVariants;

function Switch({
    className,
    color = "neutral",
    shape = "circle",
    size = "default",
    motion = "default",
    squash = true,
    ...props
}: SwitchProps) {
    return (
        <BaseSwitch.Root
            data-slot="switch"
            data-color={color}
            data-shape={shape}
            data-size={size}
            data-motion={motion}
            className={cn(switchVariants({ color, shape, size, motion, squash }), className)}
            {...props}
        >
            <BaseSwitch.Thumb data-slot="switch-thumb" className={switchThumbVariants({ motion })} />
        </BaseSwitch.Root>
    );
}

function SwitchVisual({
    className,
    color = "neutral",
    shape = "circle",
    size = "xs",
    motion = "default",
    squash = false,
    render,
    ...props
}: SwitchVisualProps) {
    const defaultProps = {
        "data-slot": "switch-visual",
        className: cn(
            switchVariants({ color, shape, size, motion, squash }),
            "pointer-events-none cursor-default",
            "data-disabled:opacity-100",
            className,
        ),
        children: <span className={switchThumbVariants({ motion })} />,
    };

    return useRender({
        defaultTagName: "span",
        render,
        props: mergeProps<"span">(defaultProps, props),
    });
}

export { Switch, SwitchVisual, switchVariants };
