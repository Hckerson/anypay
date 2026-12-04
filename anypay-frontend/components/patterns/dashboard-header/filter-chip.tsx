"use client";

import { IconX } from "@tabler/icons-react";

import { cn } from "@/lib/utils/cn";

export interface FilterChipProps {
    className?: string;
    field: string;
    onRemove: () => void;
    value: string;
    variant?: "chip" | "inline";
}

export function FilterChip({
    className,
    field,
    onRemove,
    value,
    variant = "chip",
}: FilterChipProps) {
    if (variant === "inline")
        return (
            <span className={cn("whitespace-nowrap", className)}>
                {field.toLowerCase()}{" "}
                <span className="text-foreground font-medium">{value}</span>
                <button
                    type="button"
                    onClick={onRemove}
                    aria-label={`Remove filter ${field}: ${value}`}
                    className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 ml-0.5 inline-flex size-5 translate-y-0.5 items-center justify-center rounded-sm outline-none focus-visible:ring-3"
                >
                    <IconX className="size-3.5" />
                </button>
            </span>
        );

    return (
        <span
            className={cn(
                "bg-muted inline-flex h-7 items-center gap-1 rounded-full pr-0.5 pl-3 text-xs",
                className,
            )}
        >
            <span>{field}:</span>
            <span className="font-medium">{value}</span>
            <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove filter ${field}: ${value}`}
                className="text-muted-foreground hover:bg-background hover:text-foreground focus-visible:ring-ring/50 flex size-6 items-center justify-center rounded-full outline-none focus-visible:ring-3"
            >
                <IconX className="size-3.5" />
            </button>
        </span>
    );
}
