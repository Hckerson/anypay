"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { useAlert } from "@/components/ui/alert-context";
import { alertClose } from "@/components/ui/alert-variants";
import { Button, type ButtonProps } from "@/components/ui/button";
import { CLOSE_LABEL, ICON_STROKE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

export type AlertCloseProps = Omit<
    ButtonProps,
    "children" | "loading" | "iconStart" | "iconEnd"
>;

export function AlertClose({
    className,
    onClick,
    "aria-label": label = CLOSE_LABEL,
    ...props
}: AlertCloseProps) {
    const { setOpen, variant } = useAlert("Alert.Close");

    return (
        <Button
            type="button"
            emphasis="quiet"
            tone="neutral"
            size="sm"
            data-slot="alert-close"
            aria-label={label}
            className={cn(alertClose({ variant }), className)}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented) setOpen(false);
            }}
            {...props}
        >
            <HugeiconsIcon
                icon={Cancel01Icon}
                strokeWidth={ICON_STROKE_WIDTH}
                className="size-icon-sm"
                aria-hidden="true"
            />
        </Button>
    );
}
