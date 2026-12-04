import type { Dispatch, SetStateAction } from "react";

export type SidebarState = "expanded" | "collapsed";

export type SidebarSide = "left" | "right";

export type SidebarVariant = "sidebar" | "floating" | "inset";

export type SidebarCollapsible = "offcanvas" | "icon" | "none";

export interface SidebarContextValue {
    state: SidebarState;
    open: boolean;
    setOpen: Dispatch<SetStateAction<boolean>>;
    openMobile: boolean;
    setOpenMobile: Dispatch<SetStateAction<boolean>>;
    isMobile: boolean;
    toggleSidebar: () => void;
}

export interface SidebarLayout {
    side: SidebarSide;
    variant: SidebarVariant;
    collapsible: SidebarCollapsible;
}
