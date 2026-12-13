import type { CSSProperties } from "react";

export type FadeEdge = "top" | "bottom" | "left" | "right" | "x" | "y";

export type FadeEdges = boolean | FadeEdge | FadeEdge[];

export type OverscrollBehavior = "auto" | "contain" | "none";

export type ContentMinWidth = "viewport" | "fit-content";

export type ContentHeight = "auto" | "fill";

type Edges = { top: boolean; bottom: boolean; left: boolean; right: boolean };

export const parseFadeEdges = (fadeEdges: FadeEdges): Edges => {
    if (fadeEdges === true) return { top: true, bottom: true, left: true, right: true };
    const result = { top: false, bottom: false, left: false, right: false };
    if (fadeEdges === false) return result;
    for (const edge of Array.isArray(fadeEdges) ? fadeEdges : [fadeEdges]) {
        if (edge === "x") {
            result.left = true;
            result.right = true;
        } else if (edge === "y") {
            result.top = true;
            result.bottom = true;
        } else {
            result[edge] = true;
        }
    }
    return result;
};

export const hasAnyFade = (fade: Edges) => fade.top || fade.bottom || fade.left || fade.right;

export const NATIVE_DROPPED_PROPS = [
    "render",
    "overflowEdgeThreshold",
    "style",
    "onScroll",
    "onScrollCapture",
    "onWheel",
    "onWheelCapture",
] as const;

export const SCROLL_FOCUS =
    "focus-visible:outline-focus outline-0 -outline-offset-1 outline-transparent transition-[outline-width,outline-color] duration-(--durations-fast) ease-(--timing-functions-out) outline-solid focus-visible:outline-2 focus-visible:-outline-offset-1";

export const SCROLL_FADE_SIZE = "[--scroll-fade-size:min(12%,2.5rem)]";

export const VIEWPORT_FADE = {
    top: "mask-t-from-[calc(100%-min(var(--scroll-fade-size),var(--scroll-area-overflow-y-start,0px)))]",
    bottom: "mask-b-from-[calc(100%-min(var(--scroll-fade-size),var(--scroll-area-overflow-y-end,var(--scroll-fade-size))))]",
    left: "mask-l-from-[calc(100%-min(var(--scroll-fade-size),var(--scroll-area-overflow-x-start,0px)))]",
    right: "mask-r-from-[calc(100%-min(var(--scroll-fade-size),var(--scroll-area-overflow-x-end,var(--scroll-fade-size))))]",
} as const;

export const NATIVE_FADE = {
    top: "mask-t-from-[calc(100%-var(--scroll-fade-top))]",
    bottom: "mask-b-from-[calc(100%-var(--scroll-fade-bottom))]",
    left: "mask-l-from-[calc(100%-var(--scroll-fade-left))]",
    right: "mask-r-from-[calc(100%-var(--scroll-fade-right))]",
} as const;

export const OVERSCROLL: Record<OverscrollBehavior, string | undefined> = {
    auto: undefined,
    contain: "overscroll-contain",
    none: "overscroll-none",
};

export const SCROLLBAR_IDLE =
    "opacity-0 transition-opacity delay-(--durations-normal) data-hovering:opacity-100 data-hovering:delay-0 data-hovering:duration-(--durations-fast) data-scrolling:opacity-100 data-scrolling:delay-0 data-scrolling:duration-(--durations-fast)";

export const SCROLLBAR_THUMB =
    "relative flex-1 rounded-full bg-scrollbar/50 transition-colors hover:bg-scrollbar data-scrolling:bg-scrollbar";

const REVEAL = "min(var(--scroll-fade-reveal,6rem),100%)";

export const nativeFadeStyle = (fade: Edges): CSSProperties | undefined => {
    const animations = [
        fade.top && { name: "scroll-fade-reveal-top", timeline: "scroll(y self)", range: `0 ${REVEAL}` },
        fade.bottom && { name: "scroll-fade-reveal-bottom", timeline: "scroll(y self)", range: `calc(100% - ${REVEAL}) 100%` },
        fade.left && { name: "scroll-fade-reveal-left", timeline: "scroll(x self)", range: `0 ${REVEAL}` },
        fade.right && { name: "scroll-fade-reveal-right", timeline: "scroll(x self)", range: `calc(100% - ${REVEAL}) 100%` },
    ].filter(Boolean) as { name: string; timeline: string; range: string }[];
    if (animations.length === 0) return undefined;
    return {
        animationName: animations.map((item) => item.name).join(", "),
        animationTimeline: animations.map((item) => item.timeline).join(", "),
        animationRange: animations.map((item) => item.range).join(", "),
        animationTimingFunction: "var(--timing-functions-in-out)",
        animationDuration: "1ms",
        animationFillMode: "both",
    };
};
