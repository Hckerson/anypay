import { Field as BaseField } from "@base-ui/react/field";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils/cn";

const textareaVariants = cva(
    [
        "placeholder:text-muted-foreground",
        "border border-transparent",
        "aria-invalid:outline-destructive aria-invalid:outline-2 aria-invalid:-outline-offset-1 aria-invalid:outline-solid",
        "flex field-sizing-content min-h-20 w-full rounded-cubby-lg px-4 py-3 text-lg transition-colors duration-(--durations-normal) outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:not-pointer-coarse:text-base",
        "focus-visible:outline-focus outline-0 -outline-offset-1 outline-transparent transition-[outline-width,outline-color] duration-(--durations-fast) ease-out outline-solid focus-visible:outline-2 focus-visible:-outline-offset-1",
    ],
    {
        variants: {
            variant: {
                default: "border-border-dark bg-wash-hover",
                outline: "border-border-dark bg-card bg-clip-padding",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    },
);

type TextareaProps = React.ComponentProps<"textarea"> & VariantProps<typeof textareaVariants>;

function Textarea({ className, variant, id, ...props }: TextareaProps) {
    return (
        <BaseField.Control
            id={id}
            render={
                <textarea
                    data-slot="textarea"
                    data-variant={variant ?? "default"}
                    className={cn(textareaVariants({ variant }), className)}
                    {...props}
                />
            }
        />
    );
}

export { Textarea, textareaVariants, type TextareaProps };
