import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Input as BaseInput } from "@base-ui/react/input";

import { cn } from "@/lib/utils/cn";

const inputVariants = cva(
    [
        "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground",
        "border border-border-dark",
        "flex w-full min-w-0 rounded-lg",
        "text-base transition-colors duration-(--durations-normal) sm:not-pointer-coarse:text-sm",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-disabled",
        "file:text-foreground file:inline-flex file:h-7 file:rounded-md file:border-0 file:bg-transparent file:text-sm file:font-medium",
        "aria-invalid:border-error data-invalid:border-error font-normal",
    ],
    {
        variants: {
            variant: {
                default: "bg-background-muted",
                outline: "bg-background bg-clip-padding",
            },
            size: {
                default: "h-control-md px-3 py-2 pointer-coarse:h-touch-min",
                sm: "h-control-sm px-2.5 py-1.5 pointer-coarse:h-touch-min",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);

const inputGroupState = [
    "items-center gap-2 py-0 cursor-text",
    "has-[[data-slot=input]:focus-visible]:outline-solid has-[[data-slot=input]:focus-visible]:outline-focus",
    "has-[[data-slot=input]:focus-visible]:outline-(length:--outline-widths-focus) has-[[data-slot=input]:focus-visible]:outline-offset-(--outline-offsets-focus)",
    "has-[[data-slot=input][aria-invalid=true]]:border-error has-[[data-slot=input][data-invalid]]:border-error",
    "has-[[data-slot=input]:disabled]:pointer-events-none has-[[data-slot=input]:disabled]:opacity-disabled",
];

const inputGroupControl = [
    "h-full min-w-0 flex-1 bg-transparent font-normal",
    "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground",
    "focus-visible:outline-hidden disabled:cursor-not-allowed",
];

const inputAddon =
    "flex shrink-0 items-center text-muted-foreground tabular-nums [&_svg:not([class*='size-'])]:size-icon-sm";

type InputProps = Omit<
    React.ComponentProps<typeof BaseInput>,
    "size" | "className"
> &
    VariantProps<typeof inputVariants> & {
        className?: string;
        start?: React.ReactNode;
        end?: React.ReactNode;
    };

function Input({
    className,
    size,
    variant,
    start,
    end,
    ...props
}: InputProps) {
    if (start === undefined && end === undefined) {
        return (
            <BaseInput
                data-slot="input"
                data-variant={variant ?? "default"}
                className={cn(inputVariants({ size, variant }), className)}
                {...props}
            />
        );
    }

    return (
        <div
            data-slot="input-group"
            data-variant={variant ?? "default"}
            className={cn(
                inputVariants({ size, variant }),
                inputGroupState,
                className,
            )}
        >
            {start !== undefined && (
                <span
                    data-slot="input-addon"
                    data-side="start"
                    className={inputAddon}
                >
                    {start}
                </span>
            )}
            <BaseInput
                data-slot="input"
                className={cn(inputGroupControl)}
                {...props}
            />
            {end !== undefined && (
                <span
                    data-slot="input-addon"
                    data-side="end"
                    className={inputAddon}
                >
                    {end}
                </span>
            )}
        </div>
    );
}

export { Input, inputVariants, type InputProps };
