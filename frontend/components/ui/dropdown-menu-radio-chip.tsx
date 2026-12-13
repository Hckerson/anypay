"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { cn } from "@/lib/utils/cn";

export function DropdownMenuRadioChip({ className, ...props }: MenuPrimitive.RadioItem.Props) {
    return (
        <MenuPrimitive.RadioItem
            data-slot="dropdown-menu-radio-chip"
            className={cn(
                "relative grid size-6 cursor-pointer place-content-center rounded-full text-muted-foreground outline-hidden hover:text-text-secondary focus-visible:ring-2 focus-visible:ring-focus data-checked:bg-background data-checked:text-foreground data-checked:ring-1 data-checked:ring-foreground/8 dark:data-checked:ring-foreground/14 data-checked:focus-visible:ring-2 data-checked:focus-visible:ring-focus dark:data-checked:focus-visible:ring-focus [&_svg]:size-3",
                className,
            )}
            {...props}
        />
    );
}
