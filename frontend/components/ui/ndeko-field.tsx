"use client";

import { Field as FieldPrimitive } from "@base-ui/react/field";
import { NDEKO_FIELD_ERROR, NDEKO_LABEL } from "@/lib/ui/ndeko";
import { cn } from "@/lib/utils/cn";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

function NdekoField({ className, ...props }: WithClassName<FieldPrimitive.Root.Props>) {
    return <FieldPrimitive.Root data-slot="field" className={cn("group flex flex-col gap-1.5", className)} {...props} />;
}

function NdekoFieldLabel({ className, ...props }: WithClassName<FieldPrimitive.Label.Props>) {
    return <FieldPrimitive.Label data-slot="field-label" className={cn(NDEKO_LABEL, className)} {...props} />;
}

function NdekoFieldDescription({ className, ...props }: WithClassName<FieldPrimitive.Description.Props>) {
    return <FieldPrimitive.Description data-slot="field-description" className={cn("text-muted-foreground text-caption", className)} {...props} />;
}

function NdekoFieldError({ className, ...props }: WithClassName<FieldPrimitive.Error.Props>) {
    return <FieldPrimitive.Error data-slot="field-error" className={cn(NDEKO_FIELD_ERROR, className)} {...props} />;
}

export { NdekoField, NdekoFieldDescription, NdekoFieldError, NdekoFieldLabel };
