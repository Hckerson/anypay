"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { type ComponentProps, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CommandDialog } from "@/components/ui/command-dialog";
import { CommandEmpty } from "@/components/ui/command-empty";
import { CommandFooter, CommandFooterAction, CommandFooterButton, CommandFooterDivider } from "@/components/ui/command-footer";
import { CommandGroup } from "@/components/ui/command-group";
import { CommandInput, CommandInputAction } from "@/components/ui/command-input";
import { CommandItem } from "@/components/ui/command-item";
import { CommandKeys } from "@/components/ui/command-keys";
import { CommandList } from "@/components/ui/command-list";
import { CommandLoading } from "@/components/ui/command-loading";
import { COMMAND_PANEL, type CommandVariant, commandSlot } from "@/lib/ui/command";
import { CommandContext, type CommandContextValue, CommandDialogContext, useCommand } from "@/lib/ui/command-context";
import { COMMAND_LIST_LABEL } from "@/lib/ui/constants";
import { cn } from "@/lib/utils/cn";

type CommandProps = Omit<ComponentProps<"div">, "onChange"> & {
    variant?: CommandVariant;
    search?: string;
    onSearchChange?: (search: string) => void;
    filter?: boolean;
    columns?: number;
    label?: string;
    bare?: boolean;
};

const noop = () => {};

function CommandRoot({
    variant = "spotlight",
    search: searchProp,
    onSearchChange,
    filter = true,
    columns = 5,
    label = COMMAND_LIST_LABEL,
    bare = false,
    className,
    children,
    ...props
}: CommandProps) {
    const dialog = useContext(CommandDialogContext);
    const [ownSearch, setOwnSearch] = useState("");
    const search = searchProp ?? ownSearch;
    const [highlighted, setHighlighted] = useState<string | undefined>(undefined);
    const [count, setCount] = useState(0);
    const [pane, setPane] = useState<HTMLElement | null>(null);
    const registry = useRef(new Set<string>());

    const setDialogVariant = dialog?.setVariant;
    useEffect(() => {
        setDialogVariant?.(variant);
    }, [setDialogVariant, variant]);

    const register = useCallback((value: string) => {
        registry.current.add(value);
        setCount(registry.current.size);
        return () => {
            registry.current.delete(value);
            setCount(registry.current.size);
        };
    }, []);

    const setSearch = (next: string) => {
        if (searchProp === undefined) setOwnSearch(next);
        onSearchChange?.(next);
    };

    const close = dialog?.close ?? noop;
    const context = useMemo<CommandContextValue>(
        () => ({ variant, search, filtering: filter, columns, highlighted, register, count, close, pane, setPane }),
        [variant, search, filter, columns, highlighted, register, count, close, pane],
    );
    const panel = !dialog && !bare && variant !== "inline";

    return (
        <CommandContext.Provider value={context}>
            <Autocomplete.Root
                inline
                open
                filter={null}
                grid={variant === "grid"}
                value={search}
                onValueChange={(next, details) => {
                    if (details.reason !== "item-press") setSearch(next);
                }}
                onItemHighlighted={(value) => setHighlighted(typeof value === "string" ? value : undefined)}
                autoHighlight="always"
                keepHighlight
                itemToStringValue={(value: string) => value}
            >
                <div
                    data-slot="command"
                    data-variant={variant}
                    aria-label={label}
                    className={commandSlot(
                        variant,
                        "root",
                        cn(panel && COMMAND_PANEL, panel && variant !== "spotlight" && "rounded-2xl", className),
                    )}
                    {...props}
                >
                    {children}
                </div>
            </Autocomplete.Root>
        </CommandContext.Provider>
    );
}

function CommandSeparator({ className, ...props }: ComponentProps<"div">) {
    const { variant } = useCommand("CommandSeparator");
    return <div role="separator" data-slot="command-separator" className={commandSlot(variant, "separator", className)} {...props} />;
}

const Command = Object.assign(CommandRoot, {
    Dialog: CommandDialog,
    Input: CommandInput,
    InputAction: CommandInputAction,
    List: CommandList,
    Group: CommandGroup,
    Item: CommandItem,
    Empty: CommandEmpty,
    Loading: CommandLoading,
    Separator: CommandSeparator,
    Footer: CommandFooter,
    FooterAction: CommandFooterAction,
    FooterButton: CommandFooterButton,
    FooterDivider: CommandFooterDivider,
    Keys: CommandKeys,
});

export {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandFooter,
    CommandFooterAction,
    CommandFooterButton,
    CommandFooterDivider,
    CommandGroup,
    CommandInput,
    CommandInputAction,
    CommandItem,
    CommandKeys,
    CommandList,
    CommandLoading,
    CommandSeparator,
};
