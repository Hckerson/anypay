"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Toast } from "@base-ui/react/toast";
import type * as React from "react";

import {
    ToastBody,
    toastData,
    toastReplayClass,
} from "@/components/ui/toast-body";
import { cn } from "@/lib/utils/cn";

type ToastPosition =
    | "top-start"
    | "top-center"
    | "top-end"
    | "bottom-start"
    | "bottom-center"
    | "bottom-end";

type SwipeDirection = "up" | "down" | "left" | "right";

function swipeDirections(
    position: ToastPosition,
    direction: "ltr" | "rtl",
): SwipeDirection[] {
    const vertical = position.startsWith("top") ? "up" : "down";

    if (position.endsWith("center")) return [vertical];

    const swipeLeft = position.endsWith("start") === (direction === "ltr");

    return [swipeLeft ? "left" : "right", vertical];
}

const TOAST_VIEWPORT = [
    "fixed z-(--z-indices-toast) mx-auto flex w-[calc(100%-var(--toast-inset)*2)] max-w-90 [--toast-inset:--spacing(4)] sm:[--toast-inset:--spacing(8)]",
    "data-[position*=top]:top-(--toast-inset) data-[position*=bottom]:bottom-(--toast-inset)",
    "data-[position*=start]:start-(--toast-inset) data-[position*=end]:end-(--toast-inset) data-[position*=center]:inset-x-0",
];

const TOAST_ROOT = [
    "absolute inset-x-0 z-[calc(9999-var(--toast-index))] h-(--toast-calc-height) w-full rounded-lg border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg select-none",
    "transition-[transform,opacity,height,background-color] duration-(--durations-slow) ease-out",
    "not-data-expanded:has-[[data-behind]]:bg-linear-to-b not-data-expanded:has-[[data-behind]]:from-wash-active not-data-expanded:has-[[data-behind]]:to-wash-active",
    "data-[position*=top]:top-0 data-[position*=top]:bottom-auto data-[position*=top]:origin-[50%_calc(50%-50%*min(var(--toast-index,0),1))]",
    "data-[position*=bottom]:top-auto data-[position*=bottom]:bottom-0 data-[position*=bottom]:origin-[50%_calc(50%+50%*min(var(--toast-index,0),1))]",
    "after:absolute after:inset-x-0 after:h-[calc(var(--toast-gap)+1px)] data-[position*=top]:after:top-full data-[position*=bottom]:after:bottom-full",
    "[--toast-calc-height:var(--toast-frontmost-height,var(--toast-height))] [--toast-gap:--spacing(3)] [--toast-peek:--spacing(3)] [--toast-scale:calc(max(0,1-(var(--toast-index)*.1)))] [--toast-shrink:calc(1-var(--toast-scale))]",
    "data-[position*=top]:[--toast-calc-offset-y:calc(var(--toast-offset-y)+var(--toast-index)*var(--toast-gap)+var(--toast-swipe-movement-y))]",
    "data-[position*=bottom]:[--toast-calc-offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--toast-gap)*-1+var(--toast-swipe-movement-y))]",
    "data-[position*=top]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--toast-peek))+(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
    "data-[position*=bottom]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--toast-peek))-(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
    "data-limited:opacity-0 data-expanded:h-(--toast-height)",
    "data-position:data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--toast-calc-offset-y))]",
    "motion-safe:data-[position*=top]:data-starting-style:transform-[translateY(calc(-100%-var(--toast-inset)))]",
    "motion-safe:data-[position*=bottom]:data-starting-style:transform-[translateY(calc(100%+var(--toast-inset)))]",
    "data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0 motion-reduce:transition-[opacity,height,background-color]",
    "motion-safe:data-[position*=top]:data-ending-style:not-data-limited:not-data-swipe-direction:transform-[translateY(calc(-100%-var(--toast-inset)))]",
    "motion-safe:data-[position*=bottom]:data-ending-style:not-data-limited:not-data-swipe-direction:transform-[translateY(calc(100%+var(--toast-inset)))]",
    "data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
    "data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
    "data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]",
    "data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]",
    "data-expanded:data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
    "data-expanded:data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
    "data-expanded:data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]",
    "data-expanded:data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]",
];

export type ToastStackProps = {
    position: ToastPosition;
    portalProps?: React.ComponentProps<typeof Toast.Portal>;
};

export function ToastStack({
    position,
    portalProps,
}: ToastStackProps): React.ReactElement {
    const { toasts } = Toast.useToastManager();
    const direction = useDirection();
    const swipeDirection = swipeDirections(position, direction);

    return (
        <Toast.Portal data-slot="toast-portal" {...portalProps}>
            <Toast.Viewport
                className={cn(TOAST_VIEWPORT)}
                data-position={position}
                data-slot="toast-viewport"
            >
                {toasts.map((toast) => (
                    <Toast.Root
                        key={toast.id}
                        className={cn(TOAST_ROOT, toastReplayClass(toast))}
                        {...toastData(toast).rootProps}
                        data-position={position}
                        swipeDirection={swipeDirection}
                        toast={toast}
                    >
                        <ToastBody
                            toast={toast}
                            className="transition-opacity duration-(--durations-slow) data-behind:opacity-0 data-behind:not-data-expanded:pointer-events-none data-expanded:opacity-100"
                        />
                    </Toast.Root>
                ))}
            </Toast.Viewport>
        </Toast.Portal>
    );
}
