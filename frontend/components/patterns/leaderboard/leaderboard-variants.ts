import { cva } from "class-variance-authority";

const itemVariants = cva(
    "relative isolate flex items-center rounded-md text-sm",
    {
        variants: {
            size: {
                default: "gap-3 px-2 py-1.5",
                lg: "gap-3 px-2 py-2",
                sm: "gap-2 px-1.5 py-1",
            },
        },
        defaultVariants: {
            size: "default",
        },
    },
);

const rankVariants = cva(
    "inline-flex shrink-0 items-center justify-center text-xs font-medium tabular-nums",
    {
        variants: {
            variant: {
                badge: "size-6 rounded-full bg-muted text-foreground",
                plain: "w-5 text-muted-foreground",
            },
        },
        defaultVariants: {
            variant: "plain",
        },
    },
);

const medalStyles: Record<number, string> = {
    1: "bg-chart-2/35 text-foreground",
    2: "bg-chart-2/20 text-foreground",
    3: "bg-chart-2/10 text-foreground",
};

export { itemVariants, medalStyles, rankVariants };
