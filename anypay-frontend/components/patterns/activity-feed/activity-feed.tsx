"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export function ActivityFeed({ className, ...props }: ComponentProps<"ol">) {
    return (
        <ol
            className={cn("flex flex-col [--activity-marker:2rem]", className)}
            {...props}
        />
    );
}
