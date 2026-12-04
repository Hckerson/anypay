"use client";

import type {
    BlockData,
    BlockState,
    BlockStatus,
} from "@/lib/types/block-state";
import { createContext, useContext } from "react";

export const BlockStateContext = createContext<{
    errorMessage?: string;
    state?: BlockState;
}>({});

export function getBlockState(
    status: BlockStatus | undefined,
    data: BlockData,
) {
    if (status) return status;
    const empty =
        data === undefined ||
        data === null ||
        data === "" ||
        (Array.isArray(data) && data.length === 0);
    return empty ? ("empty" as const) : undefined;
}

export function useBlockState() {
    return useContext(BlockStateContext).state;
}

export const blockStateMessages = {
    empty: "No data",
    error: "Couldn’t load",
};
