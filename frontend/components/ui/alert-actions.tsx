"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps } from "react";

import { useAlert } from "@/components/ui/alert-context";
import { alertActions } from "@/components/ui/alert-variants";
import { cn } from "@/lib/utils/cn";

export type AlertActionsProps = ComponentProps<"div"> & {
    render?: useRender.ComponentProps<"div">["render"];
};

export function AlertActions({
    className,
    render,
    ...props
}: AlertActionsProps) {
    const { variant } = useAlert("Alert.Actions");

    return useRender({
        defaultTagName: "div",
        render,
        props: mergeProps(
            {
                "data-slot": "alert-actions",
                className: cn(alertActions({ variant }), className),
            },
            props,
        ),
    });
}
