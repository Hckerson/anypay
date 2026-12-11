"use client";

import { Toast } from "@base-ui/react/toast";
import type * as React from "react";

import { ToastStack, type ToastStackProps } from "@/components/ui/toast-stack";

export const toastManager: ReturnType<typeof Toast.createToastManager> =
    Toast.createToastManager();

export interface ToastProviderProps extends Toast.Provider.Props {
    position?: ToastStackProps["position"];
    portalProps?: ToastStackProps["portalProps"];
}

export function ToastProvider({
    children,
    position = "bottom-end",
    portalProps,
    ...props
}: ToastProviderProps): React.ReactElement {
    return (
        <Toast.Provider toastManager={toastManager} {...props}>
            {children}
            <ToastStack portalProps={portalProps} position={position} />
        </Toast.Provider>
    );
}
