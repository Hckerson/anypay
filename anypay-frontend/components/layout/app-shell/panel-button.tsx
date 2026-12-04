"use client";

import { useShortcut } from "@/components/layout/app-shell/use-shortcut";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface PanelButtonProps {
    className?: string;
    icon?: ReactNode;
    label: string;
    onOpenChange: (open: boolean) => void;
    open: boolean;
    shortcut?: string;
}

export function PanelButton({
    className,
    icon,
    label,
    onOpenChange,
    open,
    shortcut,
}: PanelButtonProps) {
    useShortcut(shortcut, () => onOpenChange(!open));

    const key = shortcut?.toUpperCase();
    return (
        <Button
            variant="outline"
            aria-expanded={open}
            aria-keyshortcuts={key ? `Meta+${key} Control+${key}` : undefined}
            onClick={() => onOpenChange(!open)}
            className={cn(
                icon && "max-lg:aspect-square max-lg:px-0",
                className,
            )}
        >
            {icon}
            <span className={cn(icon && "max-lg:sr-only")}>{label}</span>
            {key && (
                <Kbd aria-hidden className="max-lg:hidden">
                    ⌘{key}
                </Kbd>
            )}
        </Button>
    );
}
