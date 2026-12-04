import type { ReactNode } from "react";

export interface PageHeaderFact {
    detail?: ReactNode;
    label: string;
    value: ReactNode;
}

export interface PageTab {
    badge?: ReactNode;
    href: string;
    icon?: ReactNode;
    id?: string;
    indicator?: ReactNode;
    title: string;
}

export interface ActionsMenuItem {
    badge?: ReactNode;
    href?: string;
    icon?: ReactNode;
    label: string;
    onSelect?: () => void;
    variant?: "default" | "destructive";
}
