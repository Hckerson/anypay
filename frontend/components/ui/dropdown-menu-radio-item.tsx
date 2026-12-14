"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { MENU_INDICATOR, MENU_ITEM } from "@/lib/ui/menu";
import { cn } from "@/lib/utils/cn";

export function DropdownMenuRadioItem({
    className,
    children,
    inset,
    ...props
}: MenuPrimitive.RadioItem.Props & { inset?: boolean }) {
    return (
        <MenuPrimitive.RadioItem
            data-slot="dropdown-menu-radio-item"
            data-inset={inset}
            className={cn(MENU_ITEM, "pe-8", className)}
            {...props}
        >
            <span className={MENU_INDICATOR} data-slot="dropdown-menu-radio-item-indicator">
                <MenuPrimitive.RadioItemIndicator>
                    <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
                </MenuPrimitive.RadioItemIndicator>
            </span>
            {children}
        </MenuPrimitive.RadioItem>
    );
}
