"use client";

import {
    LinkContext,
    NavigateContext,
} from "@/components/patterns/link/link-context";
import type { LinkComponent } from "@/lib/types/link";
import type { ReactNode } from "react";

export interface LinkProviderProps {
    children: ReactNode;
    component: LinkComponent;
    navigate?: (href: string) => void;
}

export function LinkProvider({
    children,
    component,
    navigate,
}: LinkProviderProps) {
    return (
        <LinkContext.Provider value={component}>
            <NavigateContext.Provider value={navigate}>
                {children}
            </NavigateContext.Provider>
        </LinkContext.Provider>
    );
}
