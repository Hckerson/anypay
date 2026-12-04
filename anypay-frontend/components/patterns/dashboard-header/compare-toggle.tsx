"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";

export interface CompareToggleProps {
    checked: boolean;
    className?: string;
    label?: string;
    onCheckedChange: (checked: boolean) => void;
}

export function CompareToggle({
    checked,
    className,
    label = "Compare",
    onCheckedChange,
}: CompareToggleProps) {
    return (
        <label
            className={cn(
                "flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium whitespace-nowrap",
                className,
            )}
        >
            <Switch checked={checked} onCheckedChange={onCheckedChange} />
            {label}
        </label>
    );
}
