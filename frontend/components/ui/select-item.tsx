"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckIcon } from "@hugeicons/core-free-icons";
import { SELECT_ITEM } from "@/lib/ui/select-styles";
import { cn } from "@/lib/utils/cn";

export function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
    return (
        <SelectPrimitive.Item data-slot="select-item" className={cn(SELECT_ITEM, className)} {...props}>
            <SelectPrimitive.ItemText className="break-all">{children}</SelectPrimitive.ItemText>
            <SelectPrimitive.ItemIndicator>
                <HugeiconsIcon strokeWidth={2} icon={CheckIcon} />
            </SelectPrimitive.ItemIndicator>
        </SelectPrimitive.Item>
    );
}
