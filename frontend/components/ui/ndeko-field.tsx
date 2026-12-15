"use client";

import type { Field as FieldPrimitive } from "@base-ui/react/field";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { NDEKO_FIELD_ERROR, NDEKO_LABEL } from "@/lib/ui/ndeko";
import { cn } from "@/lib/utils/cn";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

function NdekoField({ className, ...props }: WithClassName<FieldPrimitive.Root.Props>) {
    return <Field className={cn("group flex flex-col gap-1.5 space-y-0", className)} {...props} />;
}

function NdekoFieldLabel({ className, ...props }: WithClassName<FieldPrimitive.Label.Props>) {
    return <FieldLabel className={cn(NDEKO_LABEL, className)} {...props} />;
}

function NdekoFieldDescription({ className, ...props }: WithClassName<FieldPrimitive.Description.Props>) {
    return <FieldDescription className={cn("text-caption", className)} {...props} />;
}

function NdekoFieldError({ className, ...props }: WithClassName<FieldPrimitive.Error.Props>) {
    return <FieldError className={cn(NDEKO_FIELD_ERROR, className)} {...props} />;
}

export { NdekoField, NdekoFieldDescription, NdekoFieldError, NdekoFieldLabel };
