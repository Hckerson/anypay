import { createContext, useContext } from "react";
import type { CommandVariant } from "@/lib/ui/command";

export type CommandContextValue = {
    variant: CommandVariant;
    search: string;
    filtering: boolean;
    columns: number;
    highlighted: string | undefined;
    register: (value: string) => () => void;
    count: number;
    close: () => void;
    pane: HTMLElement | null;
    setPane: (node: HTMLElement | null) => void;
};

export type CommandDialogContextValue = {
    close: () => void;
    setVariant: (variant: CommandVariant) => void;
};

export const CommandContext = createContext<CommandContextValue | null>(null);

export const CommandDialogContext = createContext<CommandDialogContextValue | null>(null);

export function useCommand(part: string) {
    const command = useContext(CommandContext);
    if (!command) throw new Error(`${part} must be used inside <Command>.`);
    return command;
}
