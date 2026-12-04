"use client";

import { IconChecks } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

export function MarkAllReadButton({
    className,
    disabled,
    onClick,
    variant = "ghost",
}: {
    className?: string;
    disabled?: boolean;
    onClick: () => void;
    variant?: "ghost" | "outline";
}) {
    return (
        <Button
            className={className}
            disabled={disabled}
            onClick={onClick}
            size="sm"
            variant={variant}
        >
            <IconChecks data-icon="inline-start" />
            Mark all as read
        </Button>
    );
}
