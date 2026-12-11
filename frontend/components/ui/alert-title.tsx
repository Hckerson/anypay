"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps } from "react";

import { useAlert } from "@/components/ui/alert-context";
import { alertTitle } from "@/components/ui/alert-variants";
import { cn } from "@/lib/utils/cn";

export type AlertTitleProps = ComponentProps<"div"> & {
    render?: useRender.ComponentProps<"div">["render"];
};

export function AlertTitle({ className, render, ...props }: AlertTitleProps) {
    const { variant } = useAlert("Alert.Title");

    return useRender({
        defaultTagName: "div",
        render,
        props: mergeProps(
            {
                "data-slot": "alert-title",
                className: cn(alertTitle({ variant }), className),
            },
            props,
        ),
    });
}
