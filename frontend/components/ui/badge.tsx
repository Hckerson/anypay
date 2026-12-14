"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import type React from "react";
import { BADGE_ANCHOR, badgeVariants } from "@/lib/ui/badge";
import { cn } from "@/lib/utils/cn";

type BadgeProps = useRender.ComponentProps<"span"> & {
    variant?: VariantProps<typeof badgeVariants>["variant"];
    size?: VariantProps<typeof badgeVariants>["size"];
};

export function Badge({ className, variant = "default", size = "default", render, ...props }: BadgeProps): React.ReactElement {
    const defaultProps = {
        className: cn(badgeVariants({ size, variant }), className),
        "data-size": size,
        "data-slot": "badge",
        "data-variant": variant,
    };
    return useRender({ defaultTagName: "span", props: mergeProps<"span">(defaultProps, props), render });
}

export function BadgeAnchor({ className, render, ...props }: useRender.ComponentProps<"span">): React.ReactElement {
    const defaultProps = { className: cn(BADGE_ANCHOR, className), "data-slot": "badge-anchor" };
    return useRender({ defaultTagName: "span", props: mergeProps<"span">(defaultProps, props), render });
}
