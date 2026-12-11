"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps } from "react";

import { useAlert } from "@/components/ui/alert-context";
import { alertDescription } from "@/components/ui/alert-variants";
import { cn } from "@/lib/utils/cn";

export type AlertDescriptionProps = ComponentProps<"div"> & {
    render?: useRender.ComponentProps<"div">["render"];
};

export function AlertDescription({
    className,
    render,
    ...props
}: AlertDescriptionProps) {
    const { variant } = useAlert("Alert.Description");

    return useRender({
        defaultTagName: "div",
        render,
        props: mergeProps(
            {
                "data-slot": "alert-description",
                className: cn(alertDescription({ variant }), className),
            },
            props,
        ),
    });
}
