"use client";

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import type { ComponentProps } from "react";
import { NativeScrollArea } from "@/components/ui/native-scroll-area";
import { ScrollBar } from "@/components/ui/scroll-bar";
import {
    type ContentHeight,
    type ContentMinWidth,
    type FadeEdges,
    hasAnyFade,
    NATIVE_DROPPED_PROPS,
    OVERSCROLL,
    type OverscrollBehavior,
    parseFadeEdges,
    SCROLL_FADE_SIZE,
    SCROLL_FOCUS,
    VIEWPORT_FADE,
} from "@/lib/ui/scroll-area";
import { cn } from "@/lib/utils/cn";

export type ScrollAreaProps = BaseScrollArea.Root.Props & {
    fadeEdges?: FadeEdges;
    scrollbarGutter?: boolean;
    persistScrollbar?: boolean;
    hideScrollbar?: boolean;
    nativeScroll?: boolean;
    overscrollBehavior?: OverscrollBehavior;
    contentMinWidth?: ContentMinWidth;
    contentHeight?: ContentHeight;
    viewportRef?: (element: HTMLDivElement | null) => void;
    viewportClassName?: string;
    contentClassName?: string;
};

const CONTENT_MIN_WIDTH = { minWidth: 0 };

export function ScrollArea({
    className,
    children,
    fadeEdges = false,
    scrollbarGutter = false,
    persistScrollbar = false,
    hideScrollbar = false,
    nativeScroll = false,
    overscrollBehavior = "contain",
    contentMinWidth = "viewport",
    contentHeight = "auto",
    viewportRef,
    viewportClassName,
    contentClassName,
    ...props
}: ScrollAreaProps) {
    if (nativeScroll) {
        const divProps: Record<string, unknown> = { ...props };
        for (const key of NATIVE_DROPPED_PROPS) delete divProps[key];
        return (
            <NativeScrollArea
                {...(divProps as ComponentProps<typeof NativeScrollArea>)}
                ref={viewportRef}
                style={typeof props.style === "function" ? undefined : props.style}
                className={typeof className === "string" ? className : undefined}
                viewportClassName={viewportClassName}
                fadeEdges={fadeEdges}
                hideScrollbar={hideScrollbar}
                scrollbarGutter={scrollbarGutter}
                overscrollBehavior={overscrollBehavior}
            >
                {children}
            </NativeScrollArea>
        );
    }

    const fade = parseFadeEdges(fadeEdges);
    return (
        <BaseScrollArea.Root data-slot="scroll-area" className={cn("flex size-full min-h-0 flex-col", className)} {...props}>
            <BaseScrollArea.Viewport
                ref={viewportRef}
                data-slot="scroll-area-viewport"
                className={cn(
                    "h-full rounded-[inherit]",
                    SCROLL_FOCUS,
                    hasAnyFade(fade) && SCROLL_FADE_SIZE,
                    fade.top && VIEWPORT_FADE.top,
                    fade.bottom && VIEWPORT_FADE.bottom,
                    fade.left && VIEWPORT_FADE.left,
                    fade.right && VIEWPORT_FADE.right,
                    scrollbarGutter && "data-has-overflow-x:pb-2.5 data-has-overflow-y:pe-2.5",
                    OVERSCROLL[overscrollBehavior],
                    viewportClassName,
                )}
            >
                <BaseScrollArea.Content
                    data-slot="scroll-area-content"
                    className={cn(contentHeight === "fill" && "flex min-h-full flex-col", contentClassName)}
                    style={contentMinWidth === "viewport" ? CONTENT_MIN_WIDTH : undefined}
                >
                    {children}
                </BaseScrollArea.Content>
            </BaseScrollArea.Viewport>
            {hideScrollbar ? null : (
                <>
                    <ScrollBar orientation="vertical" persist={persistScrollbar} />
                    <ScrollBar orientation="horizontal" persist={persistScrollbar} />
                    <BaseScrollArea.Corner />
                </>
            )}
        </BaseScrollArea.Root>
    );
}
