"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { MENU_INDICATOR, MENU_ITEM } from "@/lib/ui/menu";
import { cn } from "@/lib/utils/cn";

export function DropdownMenuCheckboxItem({
    className,
    children,
    inset,
    ...props
}: MenuPrimitive.CheckboxItem.Props & { inset?: boolean }) {
    return (
        <MenuPrimitive.CheckboxItem
            data-slot="dropdown-menu-checkbox-item"
            data-inset={inset}
            className={cn(MENU_ITEM, "pe-8", className)}
            {...props}
        >
            <span className={MENU_INDICATOR} data-slot="dropdown-menu-checkbox-item-indicator">
                <MenuPrimitive.CheckboxItemIndicator>
                    <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
                </MenuPrimitive.CheckboxItemIndicator>
            </span>
            {children}
        </MenuPrimitive.CheckboxItem>
    );
}
