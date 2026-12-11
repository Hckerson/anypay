"use client";

import { Toast } from "@base-ui/react/toast";
import type * as React from "react";

import {
    ToastBody,
    toastData,
    toastReplayClass,
} from "@/components/ui/toast-body";
import { cn } from "@/lib/utils/cn";

const ANCHORED_ROOT = [
    "relative border bg-popover not-dark:bg-clip-padding text-xs text-balance text-popover-foreground",
    "transition-[scale,opacity] duration-(--durations-overlay-enter) ease-out data-ending-style:duration-(--durations-overlay-exit) data-ending-style:ease-in-out",
    "data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:data-starting-style:scale-98 motion-safe:data-ending-style:scale-98",
];

export function AnchoredToasts({
    portalProps,
}: {
    portalProps?: React.ComponentProps<typeof Toast.Portal>;
}): React.ReactElement {
    const { toasts } = Toast.useToastManager();

    return (
        <Toast.Portal data-slot="toast-portal-anchored" {...portalProps}>
            <Toast.Viewport
                className="outline-hidden"
                data-slot="toast-viewport-anchored"
            >
                {toasts.map((toast) => {
                    const { rootProps, tooltipStyle = false } =
                        toastData(toast);
                    const positionerProps = toast.positionerProps;

                    if (!positionerProps?.anchor) return null;

                    return (
                        <Toast.Positioner
                            key={toast.id}
                            className="z-(--z-indices-toast) max-w-[min(--spacing(64),var(--available-width))]"
                            data-slot="toast-positioner"
                            sideOffset={positionerProps.sideOffset ?? 4}
                            toast={toast}
                        >
                            <Toast.Root
                                className={cn(
                                    ANCHORED_ROOT,
                                    tooltipStyle
                                        ? "rounded-md shadow-md"
                                        : "rounded-lg shadow-lg",
                                    toastReplayClass(toast),
                                )}
                                {...rootProps}
                                data-slot="toast-popup"
                                toast={toast}
                            >
                                {tooltipStyle ? (
                                    <Toast.Content className="pointer-events-auto px-2 py-1">
                                        <Toast.Title data-slot="toast-title" />
                                    </Toast.Content>
                                ) : (
                                    <ToastBody toast={toast} />
                                )}
                            </Toast.Root>
                        </Toast.Positioner>
                    );
                })}
            </Toast.Viewport>
        </Toast.Portal>
    );
}
