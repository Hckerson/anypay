"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils/cn";

export const tooltipPopupVariants = cva(
    [
        "relative flex h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) bg-(--tt-bg) text-balance text-(color:--tt-fg) outline-hidden",
        "forced-colors:border forced-colors:border-[CanvasText]",
        "transition-[width,height,scale,opacity] [transition-duration:var(--durations-overlay-enter),var(--durations-overlay-enter),var(--durations-overlay-enter),var(--durations-fast)] [transition-timing-function:var(--ease-spring),var(--ease-spring),var(--ease-spring),var(--ease-out)] motion-reduce:transition-none",
        "data-starting-style:scale-60 data-starting-style:opacity-0 data-ending-style:scale-60 data-ending-style:opacity-0",
        "data-ending-style:duration-(--durations-overlay-exit) data-ending-style:ease-out",
        "data-instant:transition-none",
    ],
    {
        defaultVariants: { variant: "plain" },
        variants: {
            variant: {
                plain: "max-w-60 rounded-xl text-xs leading-5 font-medium [--tt-bg:var(--colors-text)] [--tt-fg:var(--colors-background)] [--tt-px:--spacing(3)] [--tt-py:--spacing(1.5)]",
                rich: "max-w-80 min-w-28 rounded-xl text-sm leading-5 shadow-md ring-1 ring-border [--tt-bg:var(--colors-background-alt)] [--tt-fg:var(--colors-text-muted)] [--tt-px:--spacing(4)] [--tt-py:--spacing(4)]",
                vibrant:
                    "max-w-60 rounded-xl text-xs leading-5 font-medium [--tt-bg:var(--colors-primary)] [--tt-fg:var(--colors-text-inverse)] [--tt-px:--spacing(3)] [--tt-py:--spacing(1.5)]",
            },
        },
    },
);

const TOOLTIP_VIEWPORT = [
    "relative flex size-full flex-col gap-1 overflow-clip px-(--tt-px) py-(--tt-py) data-instant:transition-none",
    "**:data-current:w-[calc(var(--popup-width)-2*var(--tt-px))] **:data-previous:w-[calc(var(--popup-width)-2*var(--tt-px))] **:data-previous:truncate",
    "**:data-current:opacity-100 **:data-previous:opacity-100 **:data-current:transition-opacity **:data-previous:transition-opacity",
    "**:data-current:data-starting-style:opacity-0 **:data-previous:data-ending-style:opacity-0",
];

export const TooltipCreateHandle: typeof TooltipPrimitive.createHandle =
    TooltipPrimitive.createHandle;

export const TooltipProvider: typeof TooltipPrimitive.Provider =
    TooltipPrimitive.Provider;

export const Tooltip: typeof TooltipPrimitive.Root = TooltipPrimitive.Root;

export function TooltipTrigger(
    props: TooltipPrimitive.Trigger.Props,
): React.ReactElement {
    return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

type TooltipPopupProps = TooltipPrimitive.Popup.Props &
    VariantProps<typeof tooltipPopupVariants> & {
        align?: TooltipPrimitive.Positioner.Props["align"];
        side?: TooltipPrimitive.Positioner.Props["side"];
        sideOffset?: TooltipPrimitive.Positioner.Props["sideOffset"];
        anchor?: TooltipPrimitive.Positioner.Props["anchor"];
        portalProps?: TooltipPrimitive.Portal.Props;
    };

export function TooltipPopup({
    className,
    align = "center",
    sideOffset = 8,
    side = "top",
    anchor,
    children,
    portalProps,
    variant,
    ...props
}: TooltipPopupProps): React.ReactElement {
    return (
        <TooltipPrimitive.Portal {...portalProps}>
            <TooltipPrimitive.Positioner
                align={align}
                anchor={anchor}
                className="z-(--z-indices-tooltip) h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform] duration-(--durations-overlay-enter) ease-spring data-instant:transition-none motion-reduce:transition-none"
                data-slot="tooltip-positioner"
                side={side}
                sideOffset={sideOffset}
            >
                <TooltipPrimitive.Popup
                    className={cn(tooltipPopupVariants({ variant }), className)}
                    data-slot="tooltip-popup"
                    {...props}
                >
                    <TooltipPrimitive.Viewport
                        className={cn(TOOLTIP_VIEWPORT)}
                        data-slot="tooltip-viewport"
                    >
                        {children}
                    </TooltipPrimitive.Viewport>
                </TooltipPrimitive.Popup>
            </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
    );
}

export function TooltipTitle({
    className,
    ...props
}: React.ComponentProps<"p">): React.ReactElement {
    return (
        <p
            className={cn("font-medium text-foreground", className)}
            data-slot="tooltip-title"
            {...props}
        />
    );
}

export function TooltipDescription({
    className,
    ...props
}: React.ComponentProps<"p">): React.ReactElement {
    return (
        <p className={className} data-slot="tooltip-description" {...props} />
    );
}

export function TooltipActions({
    className,
    ...props
}: React.ComponentProps<"div">): React.ReactElement {
    return (
        <div
            className={cn("-ms-2 mt-2 -mb-1 flex items-center gap-2", className)}
            data-slot="tooltip-actions"
            {...props}
        />
    );
}

export { TooltipPrimitive, TooltipPopup as TooltipContent };
