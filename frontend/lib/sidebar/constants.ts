export const SIDEBAR_COOKIE_NAME = "sidebar_state";

export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export const SIDEBAR_KEYBOARD_SHORTCUT = "b";

export const SIDEBAR_TOGGLE_LABEL = "Toggle Sidebar";

export const SIDEBAR_SHEET_TITLE = "Sidebar";

export const SIDEBAR_SHEET_DESCRIPTION = "Displays the mobile sidebar.";

export const SIDEBAR_ITEM_STATES =
    "hover:bg-wash-hover active:bg-wash-active focus-visible:outline-offset-(--outline-offsets-focus-inset) disabled:pointer-events-none disabled:opacity-disabled aria-disabled:pointer-events-none aria-disabled:opacity-disabled";

export const SIDEBAR_ITEM_ACTIVE =
    "data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground";

export const SIDEBAR_ITEM_ACTION =
    "flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground transition-transform group-data-[collapsible=icon]:hidden after:absolute pointer-coarse:after:-inset-3 [&>svg]:size-4 [&>svg]:shrink-0";

export const SIDEBAR_WIDTH = "var(--spacing-sidebar)";

export const SIDEBAR_WIDTH_MOBILE = "var(--spacing-sidebar-mobile)";

export const SIDEBAR_WIDTH_ICON = "var(--spacing-sidebar-rail)";
