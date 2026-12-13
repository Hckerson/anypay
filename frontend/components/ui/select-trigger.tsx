"use client";

import type { VariantProps } from "class-variance-authority";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { HugeiconsIcon } from "@hugeicons/react";
import { UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { selectTriggerVariants } from "@/lib/ui/select-styles";
import { cn } from "@/lib/utils/cn";

type SelectTriggerProps = SelectPrimitive.Trigger.Props &
    VariantProps<typeof selectTriggerVariants> & {
        hideChevronRotation?: boolean;
    };

export function SelectTrigger({ className, children, size, variant, hideChevronRotation = false, ...props }: SelectTriggerProps) {
    void hideChevronRotation;
    return (
        <SelectPrimitive.Trigger
            data-slot="select-trigger"
            data-variant={variant ?? undefined}
            className={cn(selectTriggerVariants({ size, variant }), className)}
            {...props}
        >
            {children}
            <SelectPrimitive.Icon>
                <HugeiconsIcon strokeWidth={2} icon={UnfoldMoreIcon} />
            </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
    );
}
