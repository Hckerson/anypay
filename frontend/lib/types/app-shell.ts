import type { ReactNode } from "react";
import type { Theme } from "@/lib/types/theme";

export interface NavLink {
    badge?: ReactNode;
    href: string;
    icon?: ReactNode;
    title: string;
}

export interface NavItem {
    badge?: ReactNode;
    href?: string;
    icon: ReactNode;
    items?: NavLink[];
    onSelect?: () => void;
    title: string;
}

export interface NavSection {
    items: NavItem[];
    label?: string;
}

export interface Workspace {
    id: string;
    logo: ReactNode;
    name: string;
    plan?: string;
}

export interface AppUser {
    avatar?: string;
    email: string;
    name: string;
}

export interface UserMenuLink {
    href: string;
    icon: ReactNode;
    label: string;
}

export type AppTheme = Theme;

export interface ThemeChoice {
    onValueChange: (theme: AppTheme) => void;
    value: AppTheme;
}

export interface Crumb {
    href?: string;
    label: string;
}
