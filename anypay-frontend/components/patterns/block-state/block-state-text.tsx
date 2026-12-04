"use client";

import {
    BlockStateContext,
    blockStateMessages,
} from "@/components/patterns/block-state/block-state-context";
import { SkeletonText } from "@/components/patterns/block-state/skeleton-text";
import type { BlockState } from "@/lib/types/block-state";
import { cn } from "@/lib/utils/cn";
import { type ReactNode, useContext } from "react";

export interface BlockStateTextProps {
    className?: string;
    emptyMessage?: ReactNode;
    state?: BlockState;
    variant?: "sentence" | "short";
}

export function BlockStateText({
    className,
    emptyMessage,
    state: shown,
    variant = "sentence",
}: BlockStateTextProps) {
    const { errorMessage, state: blockState } = useContext(BlockStateContext);
    const state = shown ?? blockState;
    if (!state) return null;

    if (state === "loading") {
        return (
            <span
                data-slot="block-state-text"
                className={cn("block", className)}
            >
                <SkeletonText
                    className={variant === "short" ? "w-16" : "w-48"}
                />
                <span className="sr-only">Loading</span>
            </span>
        );
    }

    return (
        <span
            data-slot="block-state-text"
            className={cn(
                "block",
                state === "error" ? "text-error" : "text-muted-foreground",
                className,
                "text-xl font-light tracking-normal",
            )}
        >
            {state === "error" && errorMessage ? (
                <>
                    <span className="block">{blockStateMessages.error}</span>
                    <span className="text-muted-foreground mt-1 block max-w-prose text-sm font-normal text-pretty whitespace-normal">
                        {errorMessage}
                    </span>
                </>
            ) : state === "empty" && emptyMessage ? (
                emptyMessage
            ) : (
                blockStateMessages[state]
            )}
        </span>
    );
}
