"use client";

import type { ComponentProps } from "react";
import { commandSlot } from "@/lib/ui/command";
import { useCommand } from "@/lib/ui/command-context";
import { COMMAND_EMPTY } from "@/lib/ui/constants";

export function CommandEmpty({ className, children = COMMAND_EMPTY, ...props }: ComponentProps<"div">) {
    const command = useCommand("CommandEmpty");
    if (command.count > 0) return null;
    return (
        <div role="status" data-slot="command-empty" className={commandSlot(command.variant, "empty", className)} {...props}>
            {children}
        </div>
    );
}
