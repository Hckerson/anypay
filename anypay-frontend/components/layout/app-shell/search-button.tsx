"use client";

import { searchCollapsed } from "@/components/layout/app-shell/search-collapsed";
import { useShortcut } from "@/components/layout/app-shell/use-shortcut";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils/cn";
import { IconSearch } from "@tabler/icons-react";

export interface SearchButtonProps {
    className?: string;
    onOpen: () => void;
    placeholder?: string;
    collapseBelow?: "lg" | "sm" | "never";
    shortcut?: boolean;
    variant?: "outline" | "secondary";
}

export function SearchButton({
    className,
    collapseBelow = "sm",
    onOpen,
    placeholder = "Search",
    shortcut = true,
    variant = "outline",
}: SearchButtonProps) {
    useShortcut(shortcut ? "k" : undefined, onOpen);
    const collapsed = searchCollapsed[collapseBelow];

    return (
        <Button
            variant={variant}
            size="sm"
            onClick={onOpen}
            aria-keyshortcuts="Meta+K Control+K"
            className={cn(collapsed.button, className)}
        >
            <IconSearch />
            <span
                className={cn(
                    "text-muted-foreground font-normal",
                    collapsed.label,
                )}
            >
                {placeholder}
            </span>
            <Kbd aria-hidden className={cn("ml-auto", collapsed.key)}>
                ⌘K
            </Kbd>
        </Button>
    );
}
