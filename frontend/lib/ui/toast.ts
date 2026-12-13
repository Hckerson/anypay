import { Alert02Icon, AlertCircleIcon, CheckmarkCircle02Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import { Toast } from "@base-ui/react/toast";
import type { ComponentProps } from "react";
import { buttonVariants, tautSize } from "@/lib/ui/button-variants";
import { cn } from "@/lib/utils/cn";

export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export type ToastSwipeDirection = "up" | "down" | "left" | "right";

export type ToastData = {
    rootProps?: Omit<ComponentProps<typeof Toast.Root>, "children" | "className" | "swipeDirection" | "toast">;
    tooltipStyle?: boolean;
};

export const toastManager = Toast.createToastManager<ToastData>();

export const anchoredToastManager = Toast.createToastManager<ToastData>();

export const TOAST_DEFAULT_POSITION: ToastPosition = "bottom-right";

export const TOAST_ICONS = {
    error: AlertCircleIcon,
    info: InformationCircleIcon,
    success: CheckmarkCircle02Icon,
    warning: Alert02Icon,
} as const;

export const TOAST_LOADING_TYPE = "loading";

export const toastSwipeDirection = (position: ToastPosition): ToastSwipeDirection[] => {
    const vertical: ToastSwipeDirection = position.startsWith("top") ? "up" : "down";
    if (position.includes("center")) return [vertical];
    if (position.includes("left")) return ["left", vertical];
    return ["right", vertical];
};

export const TOAST_ICON_TONE =
    "in-data-[type=error]:text-error in-data-[type=info]:text-info in-data-[type=success]:text-success in-data-[type=warning]:text-warning";

export const TOAST_ACTION = cn(tautSize({ size: "xs" }), buttonVariants({ variant: "outline" }), "rounded-(--r-full)");

export const TOAST_VIEWPORT = [
    "fixed z-(--z-indices-popover) mx-auto flex w-[calc(100%-var(--toast-inset)*2)] max-w-96 [--toast-inset:--spacing(4)] sm:[--toast-inset:--spacing(6)]",
    "data-[position*=top]:top-(--toast-inset)",
    "data-[position*=bottom]:bottom-(--toast-inset)",
    "data-[position*=left]:start-(--toast-inset)",
    "data-[position*=right]:end-(--toast-inset)",
    "data-[position*=center]:inset-x-0",
].join(" ");

export const TOAST_SURFACE = "bg-background-alt text-text shadow-toast";

export const TOAST_ROOT = [
    "absolute z-[calc(9999-var(--toast-index))] h-(--toast-calc-height) w-full rounded-xl select-none",
    TOAST_SURFACE,
    "transition-[transform,opacity,height] duration-(--durations-overlay-enter) [transition-timing-function:var(--timing-functions-overshoot),var(--timing-functions-out),var(--timing-functions-out)] data-ending-style:duration-(--durations-overlay-exit) motion-reduce:transition-none",
    "data-[position*=right]:end-0 data-[position*=right]:start-auto",
    "data-[position*=left]:end-auto data-[position*=left]:start-0",
    "data-[position*=center]:end-0 data-[position*=center]:start-0",
    "data-[position*=top]:top-0 data-[position*=top]:bottom-auto data-[position*=top]:origin-[50%_calc(50%-50%*min(var(--toast-index,0),1))]",
    "data-[position*=bottom]:top-auto data-[position*=bottom]:bottom-0 data-[position*=bottom]:origin-[50%_calc(50%+50%*min(var(--toast-index,0),1))]",
    "after:absolute after:start-0 after:h-[calc(var(--toast-gap)+0.0625rem)] after:w-full",
    "data-[position*=top]:after:top-full",
    "data-[position*=bottom]:after:bottom-full",
    "[--toast-calc-height:var(--toast-frontmost-height,var(--toast-height))] [--toast-gap:--spacing(3)] [--toast-peek:--spacing(3)] [--toast-scale:calc(max(0,1-(var(--toast-index)*.07)))] [--toast-shrink:calc(1-var(--toast-scale))]",
    "data-[position*=top]:[--toast-calc-offset-y:calc(var(--toast-offset-y)+var(--toast-index)*var(--toast-gap)+var(--toast-swipe-movement-y))]",
    "data-[position*=bottom]:[--toast-calc-offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--toast-gap)*-1+var(--toast-swipe-movement-y))]",
    "data-[position*=top]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--toast-peek))+(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
    "data-[position*=bottom]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--toast-peek))-(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
    "data-limited:opacity-0",
    "data-expanded:h-(--toast-height)",
    "data-position:data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--toast-calc-offset-y))] data-position:data-expanded:scale-100",
    "data-[position*=top]:data-starting-style:transform-[translateY(calc(-100%-var(--toast-inset)))_scale(0.92)] data-[position*=top]:data-starting-style:opacity-0",
    "data-[position*=bottom]:data-starting-style:transform-[translateY(calc(100%+var(--toast-inset)))_scale(0.92)] data-[position*=bottom]:data-starting-style:opacity-0",
    "data-ending-style:opacity-0",
    "data-[position*=top]:data-ending-style:not-data-limited:not-data-swipe-direction:transform-[translateY(calc(-100%-var(--toast-inset)))_scale(0.92)]",
    "data-[position*=bottom]:data-ending-style:not-data-limited:not-data-swipe-direction:transform-[translateY(calc(100%+var(--toast-inset)))_scale(0.92)]",
    "data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))] data-ending-style:data-[swipe-direction=left]:opacity-0",
    "data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))] data-ending-style:data-[swipe-direction=right]:opacity-0",
    "data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))] data-ending-style:data-[swipe-direction=up]:opacity-0",
    "data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))] data-ending-style:data-[swipe-direction=down]:opacity-0",
    "data-expanded:data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))] data-expanded:data-ending-style:data-[swipe-direction=left]:opacity-0",
    "data-expanded:data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))] data-expanded:data-ending-style:data-[swipe-direction=right]:opacity-0",
    "data-expanded:data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))] data-expanded:data-ending-style:data-[swipe-direction=up]:opacity-0",
    "data-expanded:data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))] data-expanded:data-ending-style:data-[swipe-direction=down]:opacity-0",
].join(" ");

export const TOAST_CONTENT =
    "pointer-events-auto flex items-center justify-between gap-3 overflow-hidden px-4 py-3.5 text-sm transition-opacity duration-(--durations-normal) data-behind:not-data-expanded:pointer-events-none data-behind:opacity-0 data-expanded:opacity-100";

export const ANCHORED_TOAST_ROOT = cn(
    "relative text-xs text-balance transition-[scale,opacity] duration-(--durations-normal) ease-(--timing-functions-overshoot) data-ending-style:scale-95 data-starting-style:scale-95 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
    TOAST_SURFACE,
);
