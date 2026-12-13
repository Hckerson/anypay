import type { ComponentProps } from "react";
import {
    type FadeEdges,
    hasAnyFade,
    NATIVE_FADE,
    nativeFadeStyle,
    OVERSCROLL,
    type OverscrollBehavior,
    parseFadeEdges,
    SCROLL_FADE_SIZE,
    SCROLL_FOCUS,
} from "@/lib/ui/scroll-area";
import { cn } from "@/lib/utils/cn";

export type NativeScrollAreaProps = Omit<ComponentProps<"div">, "onScroll" | "onScrollCapture" | "onWheel" | "onWheelCapture"> & {
    fadeEdges?: FadeEdges;
    hideScrollbar?: boolean;
    scrollbarGutter?: boolean;
    overscrollBehavior?: OverscrollBehavior;
    viewportClassName?: string;
    ref?: (element: HTMLDivElement | null) => void;
};

export function NativeScrollArea({
    className,
    viewportClassName,
    children,
    fadeEdges = false,
    hideScrollbar = false,
    scrollbarGutter = false,
    overscrollBehavior,
    ref,
    style,
    ...props
}: NativeScrollAreaProps) {
    const fade = parseFadeEdges(fadeEdges);
    return (
        <div
            ref={ref}
            data-slot="scroll-area"
            data-native-scroll
            className={cn(
                "size-full min-h-0 overflow-auto rounded-[inherit]",
                SCROLL_FOCUS,
                hasAnyFade(fade) && SCROLL_FADE_SIZE,
                fade.top && NATIVE_FADE.top,
                fade.bottom && NATIVE_FADE.bottom,
                fade.left && NATIVE_FADE.left,
                fade.right && NATIVE_FADE.right,
                hideScrollbar ? "[scrollbar-width:none]" : "[scrollbar-width:thin]",
                scrollbarGutter && "[scrollbar-gutter:stable]",
                "[scrollbar-color:var(--colors-scrollbar)_transparent]",
                overscrollBehavior && OVERSCROLL[overscrollBehavior],
                className,
                viewportClassName,
            )}
            style={{ ...nativeFadeStyle(fade), ...style }}
            tabIndex={0}
            {...props}
        >
            {children}
        </div>
    );
}
