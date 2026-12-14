export const NDEKO_POPUP_TRANSITION =
    "origin-(--transform-origin) transition-[opacity,scale] duration-(--durations-overlay-enter) ease-(--timing-functions-out) data-ending-style:duration-(--durations-overlay-exit) data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100";

export const NDEKO_MENU_POPUP = [
    "max-h-(--available-height) min-w-48 overflow-y-auto rounded-xl bg-popover p-1 text-popover-foreground shadow-popover outline-none",
    NDEKO_POPUP_TRANSITION,
].join(" ");

export const NDEKO_MENU_ITEM = [
    "relative flex h-8 w-full cursor-default select-none items-center gap-2.5 rounded-ndeko-md px-2 text-sm text-foreground outline-none pointer-coarse:h-touch-min",
    "data-highlighted:bg-foreground/5 data-disabled:pointer-events-none data-disabled:opacity-disabled",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
].join(" ");

export const NDEKO_MENU_LABEL = "px-2 py-1.5 text-caption font-medium text-muted-foreground";

export const NDEKO_MENU_SEPARATOR = "-mx-1 my-1 h-(--sizes-hairline) bg-border";

export const NDEKO_SELECT_TRIGGER = [
    "flex cursor-pointer items-center justify-between gap-2 text-left data-popup-open:border-foreground/30 data-placeholder:text-muted-foreground/75",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
].join(" ");

export const NDEKO_SELECT_SCROLL_ARROW = "flex h-5 w-full cursor-default items-center justify-center text-muted-foreground [&_svg]:size-3.5";

export const NDEKO_SELECT_INDICATOR =
    "absolute right-1.5 flex items-center transition-[scale,opacity] duration-(--durations-fast) ease-(--timing-functions-out) data-ending-style:scale-75 data-ending-style:opacity-0 data-starting-style:scale-75 data-starting-style:opacity-0";

export const NDEKO_SELECTED_MARK = "ndeko-chip inline-flex size-4.5 shrink-0 items-center justify-center rounded-full [--chip:var(--colors-primary)]";

export const NDEKO_SWITCH = [
    "group/switch peer relative inline-flex h-5 w-8 shrink-0 cursor-pointer items-center rounded-full bg-border-dark p-0.5 outline-none transition-colors duration-(--durations-normal)",
    "focus-visible:ring-3 focus-visible:ring-ring data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-disabled",
    "before:absolute before:inset-x-0 before:top-1/2 before:h-target-min before:-translate-y-1/2 pointer-coarse:before:-inset-x-1.5 pointer-coarse:before:h-touch-min",
].join(" ");

export const NDEKO_SWITCH_THUMB = [
    "pointer-events-none block h-4 w-4 rounded-full bg-ndeko-thumb shadow-ndeko-switch-thumb",
    "transition-[translate,width] duration-(--durations-normal) ease-(--timing-functions-out)",
    "group-active/switch:w-5 data-checked:translate-x-3 group-active/switch:data-checked:translate-x-2",
    "rtl:data-checked:-translate-x-3 rtl:group-active/switch:data-checked:-translate-x-2",
].join(" ");

export const NDEKO_TEXTAREA = "field-sizing-content max-h-[12lh] min-h-16 resize-none px-2.5 py-2 leading-normal";
