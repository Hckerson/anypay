"use client";

import { IconCalendar, IconChevronDown } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu-radio";
import {
    DATE_RANGE_PRESETS,
    DEFAULT_PRESETS,
    getDateRange,
    getPreset,
} from "@/lib/analytics/date-range";
import { formatDateRange } from "@/lib/format";
import type { DateRangePreset } from "@/lib/types/dashboard-header";
import { cn } from "@/lib/utils/cn";

export interface DateRangePickerProps {
    className?: string;
    onValueChange: (value: DateRangePreset) => void;
    presets?: DateRangePreset[];
    size?: "default" | "sm";
    today: Date;
    value: DateRangePreset;
    variant?: "button" | "inline";
}

const inlineTrigger =
    "text-foreground decoration-muted-foreground/60 hover:decoration-foreground focus-visible:ring-ring/50 inline-flex items-center gap-0.5 rounded-sm font-medium underline decoration-dotted underline-offset-4 outline-none focus-visible:ring-3 [&_svg]:size-3.5 [&_svg]:opacity-60";

export function DateRangePicker({
    className,
    onValueChange,
    presets,
    size = "default",
    today,
    value,
    variant = "button",
}: DateRangePickerProps) {
    const options = DATE_RANGE_PRESETS.filter((preset) =>
        (presets ?? DEFAULT_PRESETS).includes(preset.value),
    );
    const chevron = (
        <IconChevronDown className="text-muted-foreground ml-auto" />
    );
    const label = getPreset(value).label;
    return (
        <DropdownMenu>
            {variant === "inline" ? (
                <DropdownMenuTrigger
                    render={
                        <button
                            type="button"
                            className={cn(inlineTrigger, className)}
                            aria-label={`Date range: ${label}`}
                        />
                    }
                >
                    {label.toLowerCase()}
                    {chevron}
                </DropdownMenuTrigger>
            ) : (
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="outline"
                            size={size}
                            className={cn("justify-start", className)}
                            aria-label={`Date range: ${label}`}
                        />
                    }
                >
                    <IconCalendar className="text-muted-foreground" />
                    {label}
                    {chevron}
                </DropdownMenuTrigger>
            )}
            <DropdownMenuContent align="start" className="w-auto min-w-56">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Date range</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                        value={value}
                        onValueChange={(next) =>
                            onValueChange(next as DateRangePreset)
                        }
                    >
                        {options.map((preset) => (
                            <DropdownMenuRadioItem
                                key={preset.value}
                                closeOnClick
                                value={preset.value}
                            >
                                <span className="flex flex-1 items-center justify-between gap-4">
                                    {preset.label}
                                    <span className="text-muted-foreground text-xs">
                                        {formatDateRange(
                                            getDateRange(preset.value, today),
                                        )}
                                    </span>
                                </span>
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
