"use client";

import { Dialog } from "@base-ui/react/dialog";
import { type ReactElement, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { COMMAND_DIALOG_WIDTH, COMMAND_SLOTS, type CommandVariant } from "@/lib/ui/command";
import { CommandDialogContext } from "@/lib/ui/command-context";
import { hotkeyMatches } from "@/lib/ui/command-match";
import { COMMAND_DIALOG_LABEL, COMMAND_HOTKEY } from "@/lib/ui/constants";
import { cn } from "@/lib/utils/cn";

type CommandDialogProps = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    hotkey?: string | null;
    trigger?: ReactElement;
    label?: string;
    children?: ReactNode;
    className?: string;
};

export function CommandDialog({
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    hotkey = COMMAND_HOTKEY,
    trigger,
    label = COMMAND_DIALOG_LABEL,
    children,
    className,
}: CommandDialogProps) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen);
    const [instant, setInstant] = useState(false);
    const [variant, setVariant] = useState<CommandVariant>("spotlight");
    const open = openProp ?? ownOpen;

    const setOpen = useCallback(
        (next: boolean) => {
            if (openProp === undefined) setOwnOpen(next);
            onOpenChange?.(next);
        },
        [openProp, onOpenChange],
    );

    useEffect(() => {
        if (!hotkey) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (!hotkeyMatches(event, hotkey)) return;
            event.preventDefault();
            setInstant(true);
            setOpen(!open);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [hotkey, open, setOpen]);

    const dialog = useMemo(() => ({ close: () => setOpen(false), setVariant }), [setOpen]);
    const instantFlag = instant ? "" : undefined;

    return (
        <CommandDialogContext.Provider value={dialog}>
            <Dialog.Root
                open={open}
                onOpenChange={(next, details) => {
                    setInstant(details.reason === "escape-key");
                    setOpen(next);
                }}
            >
                {trigger ? <Dialog.Trigger render={trigger} onClick={() => setInstant(false)} /> : null}
                <Dialog.Portal>
                    <div data-instant={instantFlag} className="contents">
                        <Dialog.Backdrop className={COMMAND_SLOTS.backdrop} />
                        <Dialog.Viewport className={COMMAND_SLOTS.viewport}>
                            <Dialog.Popup
                                aria-label={label}
                                data-slot="command-dialog"
                                data-variant={variant}
                                data-instant={instantFlag}
                                className={cn(COMMAND_SLOTS.popup, COMMAND_DIALOG_WIDTH[variant], className)}
                            >
                                {children}
                            </Dialog.Popup>
                        </Dialog.Viewport>
                    </div>
                </Dialog.Portal>
            </Dialog.Root>
        </CommandDialogContext.Provider>
    );
}
