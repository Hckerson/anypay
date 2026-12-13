export const MENU_ITEM =
    "relative flex h-9 w-full cursor-pointer items-center gap-3 rounded-md px-2 text-start text-base font-normal text-foreground no-underline outline-hidden select-none data-highlighted:bg-wash-hover data-inset:ps-8 data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-sm";

export const MENU_ITEM_LABEL = "min-w-0 flex-1 truncate";

export const MENU_ITEM_ICON = "flex size-4 flex-none items-center justify-center text-text-secondary [&_svg]:size-4";

export const MENU_PANEL = [
    "max-h-(--available-height) min-w-55 overflow-hidden rounded-cubby-lg bg-popover p-1.5 text-popover-foreground shadow-menu outline-none",
    "data-[side=bottom]:data-[align=end]:origin-top-right data-[side=bottom]:data-[align=start]:origin-top-left data-[side=top]:data-[align=end]:origin-bottom-right data-[side=top]:data-[align=start]:origin-bottom-left",
    "transition-[opacity,scale] duration-(--durations-fast) ease-(--timing-functions-out) data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:transition-none motion-reduce:transition-none",
].join(" ");

export const MENU_INDICATOR = "pointer-events-none absolute end-2 flex items-center justify-center";
