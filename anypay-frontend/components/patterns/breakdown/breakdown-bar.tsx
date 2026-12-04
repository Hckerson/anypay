"use client";

import { type PointerEvent, useRef } from "react";
import { useBlockState } from "@/components/patterns/block-state";
import { useReveal } from "@/lib/hooks/use-reveal";
import type { BreakdownSegment } from "@/lib/types/breakdown";
import { cn } from "@/lib/utils/cn";
import {
    BREAKDOWN_GROW,
    findSegmentIndex,
    getTotal,
    shareOf,
} from "./breakdown-math";
import { BreakdownShares } from "./breakdown-shares";

interface BreakdownBarProps {
    animated?: boolean;
    className?: string;
    highlightIndex?: number | null;
    onActiveChange?: (
        index: number | null,
        segment: HTMLElement | null,
    ) => void;
    segments: BreakdownSegment[];
    shares?: boolean;
}

function BreakdownBar({
    animated = true,
    className,
    highlightIndex = null,
    onActiveChange,
    segments,
    shares = false,
}: BreakdownBarProps) {
    const { ref, revealed } = useReveal<HTMLDivElement>(animated);
    const state = useBlockState();
    const total = getTotal(segments);
    const hovered = useRef<number | null>(null);

    const hover = (index: number | null, segment: HTMLElement | null) => {
        if (
            hovered.current === index &&
            (index === null || highlightIndex !== null)
        )
            return;
        hovered.current = index;
        onActiveChange?.(index, segment);
    };

    const fade = (index: number) =>
        highlightIndex !== null && highlightIndex !== index && "opacity-30";

    const strip = (
        <div
            ref={ref}
            aria-hidden
            className={cn(
                "flex h-3 w-full gap-0.5 overflow-hidden rounded-full",
                state && "bg-muted",
                state === "loading" &&
                    "animate-pulse motion-reduce:animate-none",
                className,
            )}
        >
            {!state &&
                segments.map((segment, index) => (
                    <div
                        key={segment.label}
                        data-breakdown-segment
                        className={cn("h-full", BREAKDOWN_GROW, fade(index))}
                        style={{
                            backgroundColor: segment.color,
                            flexGrow: revealed ? shareOf(segment, total) : 0,
                        }}
                    />
                ))}
        </div>
    );

    const bar =
        shares && state !== "empty" && state !== "error" ? (
            <div>
                {strip}
                {state ? (
                    <div aria-hidden className="mt-2 flex h-4 gap-0.5" />
                ) : (
                    <BreakdownShares
                        fade={fade}
                        revealed={revealed}
                        segments={segments}
                        total={total}
                    />
                )}
            </div>
        ) : (
            strip
        );

    if (!onActiveChange) return bar;

    const find = (event: PointerEvent<HTMLDivElement>) => {
        const marks = Array.from(
            ref.current?.querySelectorAll<HTMLElement>(
                "[data-breakdown-segment]",
            ) ?? [],
        );
        const index = findSegmentIndex(marks, segments, event.clientX);
        hover(index === -1 ? null : index, index === -1 ? null : marks[index]);
    };

    return (
        <div
            className="-my-2 py-2"
            onPointerDown={state ? undefined : find}
            onPointerLeave={state ? undefined : () => hover(null, null)}
            onPointerMove={state ? undefined : find}
        >
            {bar}
        </div>
    );
}

export { BreakdownBar };
export type { BreakdownBarProps };
