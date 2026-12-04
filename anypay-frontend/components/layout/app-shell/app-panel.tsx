"use client";

import { panelFocusTarget } from "@/components/layout/app-shell/panel-focus-target";
import { useAppPanelPresence } from "@/components/layout/app-shell/use-app-panel-presence";
import { useDockedPanel } from "@/components/layout/app-shell/use-docked-panel";
import { isPlainClick } from "@/components/patterns/link";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { type ReactNode, useEffect, useRef } from "react";

export interface AppPanelProps {
    children: ReactNode;
    label: string;
    onOpenChange: (open: boolean) => void;
    open: boolean;
}

export function AppPanel({
    children,
    label,
    onOpenChange,
    open,
}: AppPanelProps) {
    const docked = useDockedPanel();
    const panelRef = useRef<HTMLElement>(null);
    const sheetFocus = useRef<HTMLElement | null>(null);
    const returnTo = useRef<HTMLElement | null>(null);
    const focused = useRef(false);
    const { frameRef, present, shown } = useAppPanelPresence(open);

    useEffect(() => {
        if (!docked || open === focused.current) return;
        focused.current = open;
        if (open) {
            returnTo.current =
                document.activeElement instanceof HTMLElement
                    ? document.activeElement
                    : null;
            panelFocusTarget(panelRef.current)?.focus();
        } else if (returnTo.current?.isConnected) {
            returnTo.current.focus();
        }
    }, [docked, open]);

    if (docked) {
        if (!open && !present) return null;
        return (
            <div
                ref={frameRef}
                data-state={shown ? "open" : "closed"}
                inert={!open}
                className="sticky top-0 h-svh w-96 shrink-0 overflow-clip transition-[width] duration-(--durations-slow) ease-(--timing-functions-out) data-[state=closed]:w-0 motion-reduce:transition-none"
            >
                <aside
                    ref={panelRef}
                    aria-label={label}
                    className="bg-background flex h-full w-96 flex-col border-l"
                >
                    {children}
                </aside>
            </div>
        );
    }
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                ref={(node) => {
                    sheetFocus.current = panelFocusTarget(node);
                }}
                aria-label={label}
                showCloseButton={false}
                className="w-full sm:max-w-md"
                initialFocus={sheetFocus}
                onClick={(event) => {
                    const link =
                        event.target instanceof Element
                            ? event.target.closest("a[href]")
                            : null;
                    if (
                        link &&
                        isPlainClick(event) &&
                        link.getAttribute("target") !== "_blank"
                    ) {
                        onOpenChange(false);
                    }
                }}
            >
                {children}
            </SheetContent>
        </Sheet>
    );
}
