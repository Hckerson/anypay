"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps } from "react";

import { useAlert } from "@/components/ui/alert-context";
import { ALERT_TONE, alertDetails } from "@/components/ui/alert-variants";
import { cn } from "@/lib/utils/cn";

export type AlertItemProps = ComponentProps<"li"> & {
    render?: useRender.ComponentProps<"li">["render"];
};

export function AlertItem({ className, render, ...props }: AlertItemProps) {
    const { tone } = useAlert("Alert.Item");

    return useRender({
        defaultTagName: "li",
        render,
        props: mergeProps(
            {
                "data-slot": "alert-item",
                className: cn(alertDetails.item, ALERT_TONE[tone].dot, className),
            },
            props,
        ),
    });
}
