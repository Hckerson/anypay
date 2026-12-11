import type * as React from "react";

import { cn } from "@/lib/utils/cn";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="skeleton"
            className={cn(
                "animate-skeleton rounded-sm motion-reduce:animate-none [--skeleton-highlight:var(--colors-background)] [background:linear-gradient(120deg,transparent_40%,var(--skeleton-highlight),transparent_60%)_var(--colors-skeleton)_0_0/200%_100%_fixed]",
                className,
            )}
            {...props}
        />
    );
}

export { Skeleton };
