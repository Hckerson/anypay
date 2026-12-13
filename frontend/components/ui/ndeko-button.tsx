"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import { isValidElement } from "react";
import { ndekoButtonVariants } from "@/lib/ui/ndeko";
import { cn } from "@/lib/utils/cn";

type NdekoButtonProps = Omit<ButtonPrimitive.Props, "className"> & VariantProps<typeof ndekoButtonVariants> & { className?: string };

const LINK_ROLE = { role: "link" } as const;

const NO_ROLE = {};

function rendersLink(render: ButtonPrimitive.Props["render"]) {
    if (!isValidElement<{ href?: unknown }>(render)) return false;
    return render.props.href !== undefined;
}

function defaultRoleOf(render: ButtonPrimitive.Props["render"]) {
    return rendersLink(render) ? LINK_ROLE : NO_ROLE;
}

export function NdekoButton({ className, variant, size, ...props }: NdekoButtonProps) {
    return <ButtonPrimitive data-slot="button" className={cn(ndekoButtonVariants({ variant, size }), className)} {...defaultRoleOf(props.render)} {...props} />;
}
