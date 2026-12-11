"use client";

import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import type * as React from "react";

import {
    OVERLAY_BACKDROP,
    OVERLAY_POPUP,
    OVERLAY_POPUP_SHEET,
    OVERLAY_VIEWPORT,
    OVERLAY_VIEWPORT_SHEET,
} from "@/components/ui/overlay-classes";
import { cn } from "@/lib/utils/cn";

export type AlertDialogPopupProps = AlertDialogPrimitive.Popup.Props & {
    bottomStickOnMobile?: boolean;
    portalProps?: AlertDialogPrimitive.Portal.Props;
};

export function AlertDialogPopup({
    className,
    bottomStickOnMobile = true,
    portalProps,
    ...props
}: AlertDialogPopupProps): React.ReactElement {
    return (
        <AlertDialogPrimitive.Portal {...portalProps}>
            <AlertDialogPrimitive.Backdrop
                className={cn(OVERLAY_BACKDROP)}
                data-slot="alert-dialog-backdrop"
            />
            <AlertDialogPrimitive.Viewport
                className={cn(
                    OVERLAY_VIEWPORT,
                    bottomStickOnMobile && OVERLAY_VIEWPORT_SHEET,
                )}
                data-slot="alert-dialog-viewport"
            >
                <AlertDialogPrimitive.Popup
                    className={cn(
                        OVERLAY_POPUP,
                        bottomStickOnMobile && OVERLAY_POPUP_SHEET,
                        className,
                    )}
                    data-slot="alert-dialog-popup"
                    {...props}
                />
            </AlertDialogPrimitive.Viewport>
        </AlertDialogPrimitive.Portal>
    );
}
