"use client";

import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DropdownMenuRadioChip, DropdownMenuRadioGroup } from "@/components/ui/dropdown-menu";
import { THEME_LABEL, THEME_LABELS } from "@/lib/dashboard/constants";
import { useTheme } from "@/lib/hooks/use-theme";
import type { Theme } from "@/lib/theme/store";
import type { ThemeChipLabels } from "@/lib/types";

const OPTIONS = [
    { value: "system", icon: ComputerIcon },
    { value: "light", icon: Sun03Icon },
    { value: "dark", icon: Moon02Icon },
] as const;

export function ThemeChips({ labels = {} }: { labels?: ThemeChipLabels }) {
    const [theme, setTheme] = useTheme();
    const themeLabel = labels.theme ?? THEME_LABEL;
    return (
        <div className="flex h-9 items-center justify-between px-2">
            <span className="text-sm text-text">{themeLabel}</span>
            <DropdownMenuRadioGroup
                aria-label={themeLabel}
                value={theme}
                onValueChange={(value: Theme) => setTheme(value)}
                className="flex h-6 rounded-full ring-1 ring-foreground/10 dark:ring-foreground/13"
            >
                {OPTIONS.map(({ value, icon }) => {
                    const label = labels[value] ?? THEME_LABELS[value];
                    return (
                        <DropdownMenuRadioChip key={value} value={value} closeOnClick={false} aria-label={label} title={label}>
                            <HugeiconsIcon icon={icon} strokeWidth={2} />
                        </DropdownMenuRadioChip>
                    );
                })}
            </DropdownMenuRadioGroup>
        </div>
    );
}
