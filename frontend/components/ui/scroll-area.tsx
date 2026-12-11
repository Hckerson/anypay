"use client";

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import type * as React from "react";

import { cn } from "@/lib/utils/cn";

const SCROLL_FADE = [
    "[--fade-size:--spacing(6)]",
    "mask-t-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-start)))]",
    "mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))]",
    "mask-l-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-start)))]",
    "mask-r-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-end)))]",
];

type ScrollAreaProps = ScrollAreaPrimitive.Root.Props & {
    scrollFade?: boolean;
    scrollbarGutter?: boolean;
    fill?: boolean;
    clampContentMinWidth?: boolean;
    overscrollContain?: boolean;
};

export function ScrollArea({
    className,
    children,
    scrollFade = false,
    scrollbarGutter = false,
    fill = false,
    clampContentMinWidth = true,
    overscrollContain = false,
    ...props
}: ScrollAreaProps): React.ReactElement {
    return (
        <ScrollAreaPrimitive.Root
            className={cn("size-full min-h-0", className)}
            {...props}
        >
            <ScrollAreaPrimitive.Viewport
                className={cn(
                    "h-full rounded-[inherit] focus-visible:-outline-offset-(--outline-widths-focus)",
                    overscrollContain &&
                        "data-has-overflow-y:overscroll-y-contain data-has-overflow-x:overscroll-x-contain",
                    scrollFade && SCROLL_FADE,
                    scrollbarGutter &&
                        "data-has-overflow-y:pe-2.5 data-has-overflow-x:pb-2.5",
                )}
                data-slot="scroll-area-viewport"
            >
                <ScrollAreaPrimitive.Content
                    className={cn(fill && "size-full")}
                    data-slot="scroll-area-content"
                    style={clampContentMinWidth ? { minWidth: 0 } : undefined}
                >
                    {children}
                </ScrollAreaPrimitive.Content>
            </ScrollAreaPrimitive.Viewport>
            <ScrollAreaScrollbar orientation="vertical" />
            <ScrollAreaScrollbar orientation="horizontal" />
            <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
        </ScrollAreaPrimitive.Root>
    );
}

export function ScrollAreaScrollbar({
    className,
    orientation = "vertical",
    ...props
}: ScrollAreaPrimitive.Scrollbar.Props): React.ReactElement {
    return (
        <ScrollAreaPrimitive.Scrollbar
            className={cn(
                "m-1 flex opacity-0 transition-opacity delay-(--durations-slow) duration-(--durations-normal)",
                "data-[orientation=horizontal]:h-(--sizes-scrollbar) data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-(--sizes-scrollbar)",
                "data-hovering:opacity-100 data-hovering:delay-0 data-hovering:duration-(--durations-fast)",
                "data-scrolling:opacity-100 data-scrolling:delay-0 data-scrolling:duration-(--durations-fast)",
                className,
            )}
            data-slot="scroll-area-scrollbar"
            orientation={orientation}
            {...props}
        >
            <ScrollAreaPrimitive.Thumb
                className="relative flex-1 rounded-full bg-(--colors-scrollbar-thumb)"
                data-slot="scroll-area-thumb"
            />
        </ScrollAreaPrimitive.Scrollbar>
    );
}

export { ScrollAreaScrollbar as ScrollBar, ScrollAreaPrimitive };
