import { cva } from "class-variance-authority";

const trendVariants = cva("", {
    variants: {
        variant: {
            default: "flex items-center gap-1 text-sm font-medium",
            "icon-only": "h-4 w-4",
            badge: "flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        },
        direction: {
            up: "",
            down: "",
            neutral: "",
        },
    },
    compoundVariants: [
        { variant: "default", direction: "up", class: "text-success" },
        { variant: "default", direction: "down", class: "text-error" },
        {
            variant: "default",
            direction: "neutral",
            class: "text-muted-foreground",
        },
        { variant: "icon-only", direction: "up", class: "text-success" },
        { variant: "icon-only", direction: "down", class: "text-error" },
        {
            variant: "icon-only",
            direction: "neutral",
            class: "text-muted-foreground",
        },
        {
            variant: "badge",
            direction: "up",
            class: "bg-success/10 text-success",
        },
        {
            variant: "badge",
            direction: "down",
            class: "bg-error/10 text-error",
        },
        {
            variant: "badge",
            direction: "neutral",
            class: "bg-muted text-foreground",
        },
    ],
    defaultVariants: {
        variant: "default",
        direction: "neutral",
    },
});

export { trendVariants };
