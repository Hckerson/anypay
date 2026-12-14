"use client";

import { createContext, useContext } from "react";
import type { EmptyStateContextValue } from "@/lib/ui/empty-state";

export const EmptyStateContext = createContext<EmptyStateContextValue | null>(null);

export function useEmptyState(name: string) {
    const context = useContext(EmptyStateContext);
    if (!context) throw new Error(`${name} must be used within EmptyState`);
    return context;
}
