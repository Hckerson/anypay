"use client";

import { Toast } from "@base-ui/react/toast";
import type { ComponentProps } from "react";
import { ToastIcon } from "@/components/ui/toast-icon";
import {
    TOAST_ACTION,
    TOAST_CONTENT,
    TOAST_DEFAULT_POSITION,
    TOAST_ROOT,
    TOAST_VIEWPORT,
    type ToastData,
    type ToastPosition,
    toastManager,
    toastSwipeDirection,
} from "@/lib/ui/toast";

type ToastViewportProps = { position: ToastPosition; portalProps?: ComponentProps<typeof Toast.Portal> };

function ToastViewport({ position, portalProps }: ToastViewportProps) {
    const { toasts } = Toast.useToastManager<ToastData>();
    const swipeDirection = toastSwipeDirection(position);

    return (
        <Toast.Portal data-slot="toast-portal" {...portalProps}>
            <Toast.Viewport className={TOAST_VIEWPORT} data-position={position} data-slot="toast-viewport">
                {toasts.map((toast) => (
                    <Toast.Root
                        key={toast.id}
                        className={TOAST_ROOT}
                        {...toast.data?.rootProps}
                        data-position={position}
                        swipeDirection={swipeDirection}
                        toast={toast}
                    >
                        <Toast.Content className={TOAST_CONTENT}>
                            <div className="flex items-start gap-3">
                                <ToastIcon type={toast.type} className="mt-0.5" iconClassName="size-4.5" />
                                <div className="flex flex-col gap-0.5">
                                    <Toast.Title className="text-sm font-medium tracking-tight text-text" data-slot="toast-title" />
                                    <Toast.Description
                                        className="text-xs leading-normal text-muted-foreground"
                                        data-slot="toast-description"
                                    />
                                </div>
                            </div>
                            {toast.actionProps && (
                                <Toast.Action className={TOAST_ACTION} data-slot="toast-action">
                                    {toast.actionProps.children}
                                </Toast.Action>
                            )}
                        </Toast.Content>
                    </Toast.Root>
                ))}
            </Toast.Viewport>
        </Toast.Portal>
    );
}

type ToastProviderProps = Toast.Provider.Props & {
    position?: ToastPosition;
    portalProps?: ComponentProps<typeof Toast.Portal>;
};

function ToastProvider({ children, position = TOAST_DEFAULT_POSITION, portalProps, ...props }: ToastProviderProps) {
    return (
        <Toast.Provider toastManager={toastManager} {...props}>
            {children}
            <ToastViewport portalProps={portalProps} position={position} />
        </Toast.Provider>
    );
}

export { Toast as ToastPrimitive, ToastProvider };
