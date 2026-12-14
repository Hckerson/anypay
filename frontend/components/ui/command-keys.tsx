"use client";

import type { ComponentProps } from "react";
import { commandSlot } from "@/lib/ui/command";
import { useCommand } from "@/lib/ui/command-context";

type CommandKeysProps = Omit<ComponentProps<"span">, "children"> & {
    keys: readonly string[];
};

export function CommandKeys({ keys, className, ...props }: CommandKeysProps) {
    const { variant } = useCommand("CommandKeys");
    return (
        <span data-slot="command-keys" className={commandSlot(variant, "keys", className)} {...props}>
            {keys.map((key, index) => (
                <kbd key={`${key}-${index}`} className={commandSlot(variant, "key")}>
                    {key}
                </kbd>
            ))}
        </span>
    );
}
