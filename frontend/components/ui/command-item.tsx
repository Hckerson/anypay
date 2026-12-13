"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { type ComponentProps, type ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";
import { CommandKeys } from "@/components/ui/command-keys";
import { commandSlot } from "@/lib/ui/command";
import { useCommand } from "@/lib/ui/command-context";
import { isShown, textOf } from "@/lib/ui/command-match";

type CommandItemProps = Omit<ComponentProps<"div">, "onSelect" | "title" | "className"> & {
    value?: string;
    textValue?: string;
    keywords?: readonly string[];
    icon?: ReactNode;
    subtitle?: ReactNode;
    kind?: ReactNode;
    badge?: ReactNode;
    shortcut?: readonly string[];
    preview?: ReactNode;
    onSelect?: () => void;
    closeOnSelect?: boolean;
    forceMount?: boolean;
    disabled?: boolean;
    className?: string;
};

export function CommandItem(props: CommandItemProps) {
    const {
        value: valueProp,
        textValue,
        keywords,
        icon,
        subtitle,
        kind,
        badge,
        shortcut,
        preview,
        onSelect,
        closeOnSelect = true,
        forceMount = false,
        disabled,
        className,
        children,
        ...rest
    } = props;
    const command = useCommand("CommandItem");
    const { variant, register } = command;
    const value = valueProp ?? textValue ?? textOf(children);
    const shown = isShown({ textValue, children, subtitle, kind, keywords, forceMount }, command.search, command.filtering);

    useEffect(() => {
        if (!shown) return;
        return register(value);
    }, [shown, value, register]);

    if (!shown) return null;

    const previewing = preview !== undefined && variant === "split" && command.highlighted === value;
    const end = kind || badge || shortcut;
    return (
        <>
            <Autocomplete.Item
                value={value}
                disabled={disabled}
                data-slot="command-item"
                className={commandSlot(variant, "item", className)}
                onClick={() => {
                    onSelect?.();
                    if (closeOnSelect) command.close();
                }}
                {...(rest as Autocomplete.Item.Props)}
            >
                {icon ? (
                    <span aria-hidden="true" className={commandSlot(variant, "itemIcon")}>
                        {icon}
                    </span>
                ) : null}
                <span className={commandSlot(variant, "itemTitle")}>{children}</span>
                {subtitle ? <span className={commandSlot(variant, "itemSubtitle")}>{subtitle}</span> : null}
                {end ? (
                    <span className={commandSlot(variant, "itemEnd")}>
                        {badge ? <span className={commandSlot(variant, "badge")}>{badge}</span> : null}
                        {kind ? <span>{kind}</span> : null}
                        {shortcut ? <CommandKeys keys={shortcut} /> : null}
                    </span>
                ) : null}
            </Autocomplete.Item>
            {previewing && command.pane ? createPortal(preview, command.pane) : null}
        </>
    );
}
