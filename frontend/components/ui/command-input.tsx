"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps, ReactNode } from "react";
import { CommandKeys } from "@/components/ui/command-keys";
import { COMMAND_GLYPH_STROKE, commandSlot } from "@/lib/ui/command";
import { useCommand } from "@/lib/ui/command-context";
import { COMMAND_PLACEHOLDER, COMMAND_SEARCH_LABEL } from "@/lib/ui/constants";

type CommandInputProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "prefix" | "className"> & {
    icon?: ReactNode;
    prefix?: ReactNode;
    children?: ReactNode;
    className?: string;
};

export function CommandInput({ icon, prefix, children, className, placeholder = COMMAND_PLACEHOLDER, ...props }: CommandInputProps) {
    const { variant } = useCommand("CommandInput");
    return (
        <Autocomplete.InputGroup data-slot="command-input" className={commandSlot(variant, "inputRow")}>
            {icon === null ? null : (
                <span aria-hidden="true" className={commandSlot(variant, "inputIcon")}>
                    {icon ?? <HugeiconsIcon icon={Search01Icon} strokeWidth={COMMAND_GLYPH_STROKE} />}
                </span>
            )}
            {prefix ? (
                <span data-slot="command-prefix" className={commandSlot(variant, "prefix")}>
                    {prefix}
                </span>
            ) : null}
            <Autocomplete.Input
                aria-label={typeof placeholder === "string" ? placeholder : COMMAND_SEARCH_LABEL}
                placeholder={placeholder}
                className={commandSlot(variant, "input", className)}
                {...(props as Autocomplete.Input.Props)}
            />
            {children}
        </Autocomplete.InputGroup>
    );
}

type CommandInputActionProps = ComponentProps<"button"> & {
    keys?: readonly string[];
};

export function CommandInputAction({ keys, className, children, type = "button", ...props }: CommandInputActionProps) {
    const { variant } = useCommand("CommandInputAction");
    return (
        <button type={type} data-slot="command-input-action" className={commandSlot(variant, "inputAction", className)} {...props}>
            {children}
            {keys ? <CommandKeys keys={keys} /> : null}
        </button>
    );
}
