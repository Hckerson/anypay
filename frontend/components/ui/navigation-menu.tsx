"use client";

import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { cn } from "@/lib/utils/cn";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

function NavigationMenu({ className, ...props }: WithClassName<NavigationMenuPrimitive.Root.Props>) {
    return (
        <NavigationMenuPrimitive.Root
            data-slot="navigation-menu"
            className={cn("relative min-w-max", className)}
            {...props}
        />
    );
}

function NavigationMenuList({ className, ...props }: WithClassName<NavigationMenuPrimitive.List.Props>) {
    return (
        <NavigationMenuPrimitive.List
            data-slot="navigation-menu-list"
            className={cn("relative flex items-center gap-1", className)}
            {...props}
        />
    );
}

function NavigationMenuItem({ className, ...props }: WithClassName<NavigationMenuPrimitive.Item.Props>) {
    return (
        <NavigationMenuPrimitive.Item
            data-slot="navigation-menu-item"
            className={cn("relative", className)}
            {...props}
        />
    );
}

function NavigationMenuLink({ className, ...props }: WithClassName<NavigationMenuPrimitive.Link.Props>) {
    return (
        <NavigationMenuPrimitive.Link
            data-slot="navigation-menu-link"
            className={cn(
                "flex flex-col gap-1 rounded-lg p-2.5 text-sm outline-none transition-colors hover:bg-foreground/4 focus-visible:ring-3 focus-visible:ring-focus data-active:bg-primary/6",
                className,
            )}
            {...props}
        />
    );
}

export { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList };
