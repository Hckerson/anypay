"use client";

import type { ComponentProps } from "react";
import { Spinner } from "@/components/ui/spinner";
import { commandSlot } from "@/lib/ui/command";
import { useCommand } from "@/lib/ui/command-context";
import { COMMAND_SEARCHING } from "@/lib/ui/constants";

export function CommandLoading({ className, children = COMMAND_SEARCHING, ...props }: ComponentProps<"div">) {
    const { variant } = useCommand("CommandLoading");
    return (
        <div data-slot="command-loading" className={commandSlot(variant, "loading", className)} {...props}>
            <Spinner size="xs" aria-label={typeof children === "string" ? children : undefined} />
            {children}
        </div>
    );
}
