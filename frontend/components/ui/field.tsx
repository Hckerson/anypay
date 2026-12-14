"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type * as React from "react";
import { fieldControlVariants } from "@/lib/ui/field-control";
import { cn } from "@/lib/utils/cn";

function Field({ className, ...props }: BaseField.Root.Props) {
    return <BaseField.Root data-slot="field" className={cn("space-y-2", className)} {...props} />;
}

function FieldLabel({ className, ...props }: BaseField.Label.Props) {
    return (
        <BaseField.Label
            data-slot="field-label"
            className={cn(
                "flex items-center gap-2 text-label text-text select-none",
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
            className={(state) => cn(fieldControlVariants(), typeof className === "function" ? className(state) : className)}
            {...props}
        />
    );
}

function FieldDescription({ className, ...props }: BaseField.Description.Props) {
    return (
        <BaseField.Description
            data-slot="field-description"
            className={cn("text-sm text-muted-foreground data-disabled:opacity-disabled", className)}
            {...props}
        />
    );
}

function FieldError({ className, ...props }: BaseField.Error.Props) {
    return (
        <BaseField.Error
            data-slot="field-error"
            className={cn(
                "text-sm text-error",
                "[[data-slot=field-error-slot]>&]:transition-opacity [[data-slot=field-error-slot]>&]:duration-(--durations-fast) [[data-slot=field-error-slot]>&]:ease-(--timing-functions-out)",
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
                "-mt-2 grid h-0 overflow-clip [interpolate-size:allow-keywords] *:col-start-1 *:row-start-1",
                "ease-(--timing-functions-out) motion-safe:transition-[height,margin-top] motion-safe:duration-(--durations-fast)",
                "has-[[data-slot=field-error]:not([data-ending-style])]:mt-0 has-[[data-slot=field-error]:not([data-ending-style])]:h-auto",
                className,
            )}
            {...props}
        />
    );
}

function FieldItem({ className, ...props }: BaseField.Item.Props) {
    return <BaseField.Item data-slot="field-item" className={cn("flex items-center gap-3", className)} {...props} />;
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
