import { cva } from "class-variance-authority";

export const badgeVariants = cva(
    [
        "relative inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-transparent font-medium tabular-nums outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-38 data-disabled:pointer-events-none data-disabled:opacity-38",
        "[&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "[button&,a&]:cursor-pointer [button&,a&]:pointer-coarse:after:absolute [button&,a&]:pointer-coarse:after:size-full [button&,a&]:pointer-coarse:after:min-h-11 [button&,a&]:pointer-coarse:after:min-w-11",
    ],
    {
        defaultVariants: { size: "default", variant: "default" },
        variants: {
            size: {
                default: "h-6 min-w-6 px-2.5 text-caption leading-4",
                dot: "size-2 p-0",
                lg: "h-7 min-w-7 px-3 text-base leading-5 [&_svg:not([class*='size-'])]:size-3.5",
                sm: "h-5 min-w-5 px-2 text-caption leading-4",
            },
            variant: {
                default: "bg-primary text-primary-foreground [button&,a&]:hover:bg-badge-primary-hover",
                destructive: "bg-destructive text-destructive-foreground [button&,a&]:hover:bg-badge-error-hover",
                error: "bg-error-light text-error",
                info: "bg-badge-info text-info",
                outline: "border-border bg-card text-foreground [button&,a&]:hover:bg-wash-hover",
                secondary: "bg-secondary text-secondary-foreground [button&,a&]:hover:bg-badge-secondary-hover",
                success: "bg-badge-success text-success",
                warning: "bg-badge-warning text-warning",
            },
        },
    },
);

export const BADGE_ANCHOR =
    "relative inline-flex shrink-0 *:data-[slot=badge]:absolute *:data-[slot=badge]:data-[size=dot]:-end-0.5 *:data-[slot=badge]:data-[size=dot]:-top-0.5 *:data-[slot=badge]:not-data-[size=dot]:start-1/2 *:data-[slot=badge]:not-data-[size=dot]:-top-1.5 *:data-[slot=badge]:not-data-[size=dot]:ms-0.5";
