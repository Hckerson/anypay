"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog-footer";
import { DialogHeader } from "@/components/ui/dialog-header";
import { DialogPanel } from "@/components/ui/dialog-panel";
import { CLOSE_LABEL, ICON_STROKE_WIDTH } from "@/lib/constants";
import {
    DIALOG_BACKDROP,
    DIALOG_DESCRIPTION,
    DIALOG_ICON,
    DIALOG_POPUP,
    DIALOG_POPUP_FULLSCREEN,
    DIALOG_TITLE,
    DIALOG_VIEWPORT,
} from "@/lib/ui/dialog";
import { cn } from "@/lib/utils/cn";

const DialogCreateHandle: typeof DialogPrimitive.createHandle = DialogPrimitive.createHandle;

const Dialog = DialogPrimitive.Root;

const DialogPortal = DialogPrimitive.Portal;

function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
    return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogClose(props: DialogPrimitive.Close.Props) {
    return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogBackdrop({ className, ...props }: DialogPrimitive.Backdrop.Props) {
    return <DialogPrimitive.Backdrop className={cn(DIALOG_BACKDROP, className)} data-slot="dialog-backdrop" {...props} />;
}

function DialogViewport({ className, ...props }: DialogPrimitive.Viewport.Props) {
    return <DialogPrimitive.Viewport className={cn(DIALOG_VIEWPORT, className)} data-slot="dialog-viewport" {...props} />;
}

type DialogPopupProps = DialogPrimitive.Popup.Props & {
    showCloseButton?: boolean;
    fullscreenOnMobile?: boolean;
    closeProps?: DialogPrimitive.Close.Props;
    portalProps?: DialogPrimitive.Portal.Props;
};

function DialogPopup({
    className,
    children,
    showCloseButton = false,
    fullscreenOnMobile = false,
    closeProps,
    portalProps,
    ...props
}: DialogPopupProps) {
    return (
        <DialogPortal {...portalProps}>
            <DialogBackdrop />
            <DialogViewport className={cn(fullscreenOnMobile && "max-sm:pt-0")}>
                <DialogPrimitive.Popup
                    className={cn(DIALOG_POPUP, fullscreenOnMobile && DIALOG_POPUP_FULLSCREEN, className)}
                    data-closable={showCloseButton ? "" : undefined}
                    data-slot="dialog-popup"
                    {...props}
                >
                    {children}
                    {showCloseButton && (
                        <DialogPrimitive.Close
                            aria-label={CLOSE_LABEL}
                            className="absolute end-4 top-4"
                            render={<Button size="icon-sm" variant="ghost" />}
                            {...closeProps}
                        >
                            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                        </DialogPrimitive.Close>
                    )}
                </DialogPrimitive.Popup>
            </DialogViewport>
        </DialogPortal>
    );
}

function DialogIcon({ className, ...props }: React.ComponentProps<"div">) {
    return <div aria-hidden="true" className={cn(DIALOG_ICON, className)} data-slot="dialog-icon" {...props} />;
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
    return <DialogPrimitive.Title className={cn(DIALOG_TITLE, className)} data-slot="dialog-title" {...props} />;
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
    return (
        <DialogPrimitive.Description className={cn(DIALOG_DESCRIPTION, className)} data-slot="dialog-description" {...props} />
    );
}

export {
    Dialog,
    DialogBackdrop,
    DialogClose,
    DialogBackdrop as DialogOverlay,
    DialogPopup as DialogContent,
    DialogCreateHandle,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogIcon,
    DialogPanel,
    DialogPopup,
    DialogPortal,
    DialogPrimitive,
    DialogTitle,
    DialogTrigger,
    DialogViewport,
};
