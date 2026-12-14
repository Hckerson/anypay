import { cva } from "class-variance-authority";

export const fieldControlVariants = cva(
    [
        "placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground",
        "border border-transparent",
        "flex w-full min-w-0 rounded-cubby-lg",
        "text-lg transition-colors duration-(--durations-normal) sm:not-pointer-coarse:text-base",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60",
        "file:text-foreground file:inline-flex file:h-7 file:rounded-lg file:border-0 file:bg-transparent file:text-base file:font-medium",
        "focus-visible:outline-focus outline-0 -outline-offset-1 outline-transparent transition-[outline-width,outline-color] duration-(--durations-fast) ease-out outline-solid focus-visible:outline-2 focus-visible:-outline-offset-1",
        "aria-invalid:outline-destructive aria-invalid:outline-2 aria-invalid:-outline-offset-1 aria-invalid:outline-solid font-normal",
    ],
    {
        variants: {
            variant: {
                default: "border-border-dark bg-wash-hover",
                outline: "border-border-dark bg-card bg-clip-padding",
            },
            size: {
                default: "h-10 px-3 py-2 sm:not-pointer-coarse:h-9",
                sm: "h-9 px-2.5 py-1.5 sm:not-pointer-coarse:h-8",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);
