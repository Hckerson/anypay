"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { MENU_ITEM } from "@/lib/ui/menu";
import { cn } from "@/lib/utils/cn";

export function DropdownMenuItem({
    className,
    inset,
    variant = "default",
    ...props
}: MenuPrimitive.Item.Props & { inset?: boolean; variant?: "default" | "destructive" }) {
    return (
        <MenuPrimitive.Item
            data-slot="dropdown-menu-item"
            data-inset={inset}
            data-variant={variant}
            className={cn(
                "group/dropdown-menu-item",
                MENU_ITEM,
                "data-[variant=destructive]:text-error data-[variant=destructive]:data-highlighted:bg-error-light",
                className,
            )}
            {...props}
        />
    );
}
