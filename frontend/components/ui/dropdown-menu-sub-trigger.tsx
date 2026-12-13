"use client";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { MENU_ITEM } from "@/lib/ui/menu";
import { cn } from "@/lib/utils/cn";

export function DropdownMenuSubTrigger({
    className,
    inset,
    children,
    ...props
}: MenuPrimitive.SubmenuTrigger.Props & { inset?: boolean }) {
    return (
        <MenuPrimitive.SubmenuTrigger
            data-slot="dropdown-menu-sub-trigger"
            data-inset={inset}
            className={cn(MENU_ITEM, "data-popup-open:bg-wash-hover", className)}
            {...props}
        >
            {children}
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="ms-auto cn-rtl-flip" />
        </MenuPrimitive.SubmenuTrigger>
    );
}
