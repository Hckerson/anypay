"use client";

import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import {
    DIALOG_BACKDROP,
    DIALOG_DESCRIPTION,
    DIALOG_POPUP,
    DIALOG_TITLE,
    DIALOG_VIEWPORT,
} from "@/lib/ui/dialog";
import { cn } from "@/lib/utils/cn";

const AlertDialogCreateHandle: typeof AlertDialogPrimitive.createHandle = AlertDialogPrimitive.createHandle;

const AlertDialog = AlertDialogPrimitive.Root;

const AlertDialogPortal = AlertDialogPrimitive.Portal;

function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props) {
    return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

function AlertDialogBackdrop({ className, ...props }: AlertDialogPrimitive.Backdrop.Props) {
    return (
        <AlertDialogPrimitive.Backdrop
            className={cn(DIALOG_BACKDROP, className)}
            data-slot="alert-dialog-backdrop"
            {...props}
        />
    );
}

function AlertDialogViewport({ className, ...props }: AlertDialogPrimitive.Viewport.Props) {
    return (
        <AlertDialogPrimitive.Viewport
            className={cn(DIALOG_VIEWPORT, className)}
            data-slot="alert-dialog-viewport"
            {...props}
        />
    );
}

type AlertDialogPopupProps = AlertDialogPrimitive.Popup.Props & {
    portalProps?: AlertDialogPrimitive.Portal.Props;
};

function AlertDialogPopup({ className, portalProps, ...props }: AlertDialogPopupProps) {
    return (
        <AlertDialogPortal {...portalProps}>
            <AlertDialogBackdrop />
            <AlertDialogViewport>
                <AlertDialogPrimitive.Popup
                    className={cn(DIALOG_POPUP, className)}
                    data-slot="dialog-popup"
                    {...props}
                />
            </AlertDialogViewport>
        </AlertDialogPortal>
    );
}

function AlertDialogTitle({ className, ...props }: AlertDialogPrimitive.Title.Props) {
    return (
        <AlertDialogPrimitive.Title className={cn(DIALOG_TITLE, className)} data-slot="alert-dialog-title" {...props} />
    );
}

function AlertDialogDescription({ className, ...props }: AlertDialogPrimitive.Description.Props) {
    return (
        <AlertDialogPrimitive.Description
            className={cn(DIALOG_DESCRIPTION, className)}
            data-slot="alert-dialog-description"
            {...props}
        />
    );
}

function AlertDialogClose(props: AlertDialogPrimitive.Close.Props) {
    return <AlertDialogPrimitive.Close data-slot="alert-dialog-close" {...props} />;
}

export { DialogFooter as AlertDialogFooter, DialogHeader as AlertDialogHeader, DialogIcon as AlertDialogIcon } from "@/components/ui/dialog";

export {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogClose,
    AlertDialogPopup as AlertDialogContent,
    AlertDialogCreateHandle,
    AlertDialogDescription,
    AlertDialogBackdrop as AlertDialogOverlay,
    AlertDialogPopup,
    AlertDialogPortal,
    AlertDialogPrimitive,
    AlertDialogTitle,
    AlertDialogTrigger,
    AlertDialogViewport,
};
