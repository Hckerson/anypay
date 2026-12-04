"use client";

import { BlockStateContext } from "@/components/patterns/block-state/block-state-context";
import type { BlockState } from "@/lib/types/block-state";
import { type ReactNode, useContext, useMemo } from "react";

export interface BlockStateProviderProps {
    children: ReactNode;
    errorMessage?: string;
    state?: BlockState;
}

export function BlockStateProvider({
    children,
    errorMessage,
    state,
}: BlockStateProviderProps) {
    const outer = useContext(BlockStateContext);
    const message = errorMessage ?? outer.errorMessage;
    const value = useMemo(
        () => ({ errorMessage: message, state }),
        [message, state],
    );
    return (
        <BlockStateContext.Provider value={value}>
            {children}
        </BlockStateContext.Provider>
    );
}
