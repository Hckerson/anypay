"use client";

import { Toast } from "@base-ui/react/toast";
import type { ComponentProps } from "react";
import { ToastIcon } from "@/components/ui/toast-icon";
import { ANCHORED_TOAST_ROOT, anchoredToastManager, TOAST_ACTION, type ToastData } from "@/lib/ui/toast";
import { cn } from "@/lib/utils/cn";

type AnchoredToastViewportProps = { portalProps?: ComponentProps<typeof Toast.Portal> };

function AnchoredToastViewport({ portalProps }: AnchoredToastViewportProps) {
    const { toasts } = Toast.useToastManager<ToastData>();

    return (
        <Toast.Portal data-slot="toast-portal-anchored" {...portalProps}>
            <Toast.Viewport className="outline-none" data-slot="toast-viewport-anchored">
                {toasts.map((toast) => {
                    const tooltipStyle = toast.data?.tooltipStyle ?? false;
                    const positionerProps = toast.positionerProps;
                    if (!positionerProps?.anchor) return null;

                    return (
                        <Toast.Positioner
                            key={toast.id}
                            className="z-(--z-indices-popover) max-w-[min(--spacing(64),var(--available-width))]"
                            data-slot="toast-positioner"
                            sideOffset={positionerProps.sideOffset ?? 4}
                            toast={toast}
                        >
                            <Toast.Root
                                className={cn(ANCHORED_TOAST_ROOT, tooltipStyle ? "rounded-lg" : "rounded-xl")}
                                {...toast.data?.rootProps}
                                data-slot="toast-popup"
                                toast={toast}
                            >
                                {tooltipStyle ? (
                                    <Toast.Content className="pointer-events-auto px-2.5 py-1.5">
                                        <Toast.Title data-slot="toast-title" />
                                    </Toast.Content>
                                ) : (
                                    <Toast.Content className="pointer-events-auto flex items-center justify-between gap-2.5 overflow-hidden px-3.5 py-2.5 text-xs">
                                        <div className="flex items-center gap-2">
                                            <ToastIcon type={toast.type} iconClassName="size-icon-sm" />
                                            <div className="flex flex-col gap-0.5">
                                                <Toast.Title className="font-medium" data-slot="toast-title" />
                                                <Toast.Description className="text-muted-foreground" data-slot="toast-description" />
                                            </div>
                                        </div>
                                        {toast.actionProps && (
                                            <Toast.Action className={TOAST_ACTION} data-slot="toast-action">
                                                {toast.actionProps.children}
                                            </Toast.Action>
                                        )}
                                    </Toast.Content>
                                )}
                            </Toast.Root>
                        </Toast.Positioner>
                    );
                })}
            </Toast.Viewport>
        </Toast.Portal>
    );
}

type AnchoredToastProviderProps = Toast.Provider.Props & { portalProps?: ComponentProps<typeof Toast.Portal> };

function AnchoredToastProvider({ children, portalProps, ...props }: AnchoredToastProviderProps) {
    return (
        <Toast.Provider toastManager={anchoredToastManager} {...props}>
            {children}
            <AnchoredToastViewport portalProps={portalProps} />
        </Toast.Provider>
    );
}

export { AnchoredToastProvider };
