"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
    Alert02Icon,
    AlertCircleIcon,
    CheckmarkCircle02Icon,
    InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps } from "react";

import { useAlert } from "@/components/ui/alert-context";
import { ALERT_TONE, alertIcon } from "@/components/ui/alert-variants";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

const TONE_GLYPH = {
    neutral: InformationCircleIcon,
    info: InformationCircleIcon,
    success: CheckmarkCircle02Icon,
    warning: Alert02Icon,
    error: AlertCircleIcon,
} as const;

export type AlertIconProps = ComponentProps<"span"> & {
    render?: useRender.ComponentProps<"span">["render"];
};

export function AlertIcon({
    className,
    children,
    render,
    ...props
}: AlertIconProps) {
    const { tone, variant } = useAlert("Alert.Icon");

    return useRender({
        defaultTagName: "span",
        render,
        props: mergeProps(
            {
                "data-slot": "alert-icon",
                "aria-hidden": "true",
                className: cn(
                    alertIcon({ variant }),
                    ALERT_TONE[tone].ink,
                    variant === "default" && ALERT_TONE[tone].disc,
                    className,
                ),
                children: children ?? (
                    <HugeiconsIcon
                        icon={TONE_GLYPH[tone]}
                        strokeWidth={ICON_STROKE_WIDTH}
                        className="size-icon-md"
                    />
                ),
            },
            props,
        ),
    });
}
