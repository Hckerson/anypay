"use client";

import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";

import { inputVariants } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

function Field({ className, ...props }: BaseField.Root.Props) {
    return (
        <BaseField.Root
            data-slot="field"
            className={cn("space-y-2", className)}
            {...props}
        />
    );
}

function FieldLabel({ className, ...props }: BaseField.Label.Props) {
    return (
        <BaseField.Label
            data-slot="field-label"
            className={cn(
                "text-foreground flex items-center gap-2 text-sm leading-5 font-medium select-none",
                "data-disabled:pointer-events-none data-disabled:opacity-disabled",
                "data-invalid:text-error",
                className,
            )}
            {...props}
        />
    );
}

function FieldControl({ className, ...props }: BaseField.Control.Props) {
    return (
        <BaseField.Control
            data-slot="field-control"
            className={cn(inputVariants(), className)}
            {...props}
        />
    );
}

function FieldDescription({
    className,
    ...props
}: BaseField.Description.Props) {
    return (
        <BaseField.Description
            data-slot="field-description"
            className={cn(
                "text-muted-foreground text-sm data-disabled:opacity-disabled",
                className,
            )}
            {...props}
        />
    );
}

function FieldError({ className, ...props }: BaseField.Error.Props) {
    return (
        <BaseField.Error
            data-slot="field-error"
            className={cn(
                "text-error text-sm",
                "[[data-slot=field-error-slot]>&]:transition-opacity [[data-slot=field-error-slot]>&]:duration-(--durations-fast) motion-reduce:[[data-slot=field-error-slot]>&]:transition-none",
                "[[data-slot=field-error-slot]>&[data-ending-style]]:opacity-0 [[data-slot=field-error-slot]>&[data-starting-style]]:opacity-0",
                "[[data-slot=field-error-slot]:has(>[data-slot=field-error]:not([data-ending-style]))>&[data-ending-style]]:hidden",
                "[[data-slot=field-error-slot]:has(>[data-slot=field-error][data-ending-style])>&[data-starting-style]]:opacity-100",
                className,
            )}
            {...props}
        />
    );
}

function FieldErrorSlot({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="field-error-slot"
            className={cn(
                "grid min-h-lh text-sm *:col-start-1 *:row-start-1",
                className,
            )}
            {...props}
        />
    );
}

function FieldItem({ className, ...props }: BaseField.Item.Props) {
    return (
        <BaseField.Item
            data-slot="field-item"
            className={cn("flex items-center gap-3", className)}
            {...props}
        />
    );
}

const FieldValidity = BaseField.Validity;

export {
    Field,
    FieldLabel,
    FieldControl,
    FieldDescription,
    FieldError,
    FieldErrorSlot,
    FieldItem,
    FieldValidity,
};
