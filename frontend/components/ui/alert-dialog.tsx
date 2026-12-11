"use client";

import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import type * as React from "react";

import { AlertDialogPopup } from "@/components/ui/alert-dialog-popup";
import {
    OVERLAY_BACKDROP,
    OVERLAY_DESCRIPTION,
    OVERLAY_FOOTER,
    OVERLAY_FOOTER_FILLED,
    OVERLAY_TITLE,
    OVERLAY_VIEWPORT,
} from "@/components/ui/overlay-classes";
import { cn } from "@/lib/utils/cn";

export const AlertDialogCreateHandle: typeof AlertDialogPrimitive.createHandle =
    AlertDialogPrimitive.createHandle;

export const AlertDialog: typeof AlertDialogPrimitive.Root =
    AlertDialogPrimitive.Root;

export const AlertDialogPortal: typeof AlertDialogPrimitive.Portal =
    AlertDialogPrimitive.Portal;

export function AlertDialogTrigger(
    props: AlertDialogPrimitive.Trigger.Props,
): React.ReactElement {
    return (
        <AlertDialogPrimitive.Trigger
            data-slot="alert-dialog-trigger"
            {...props}
        />
    );
}

export function AlertDialogBackdrop({
    className,
    ...props
}: AlertDialogPrimitive.Backdrop.Props): React.ReactElement {
    return (
        <AlertDialogPrimitive.Backdrop
            className={cn(OVERLAY_BACKDROP, className)}
            data-slot="alert-dialog-backdrop"
            {...props}
        />
    );
}

export function AlertDialogViewport({
    className,
    ...props
}: AlertDialogPrimitive.Viewport.Props): React.ReactElement {
    return (
        <AlertDialogPrimitive.Viewport
            className={cn(OVERLAY_VIEWPORT, className)}
            data-slot="alert-dialog-viewport"
            {...props}
        />
    );
}

export function AlertDialogHeader({
    className,
    ...props
}: React.ComponentProps<"div">): React.ReactElement {
    return (
        <div
            className={cn(
                "flex flex-col gap-sm p-lg text-center max-sm:pb-md sm:text-start",
                className,
            )}
            data-slot="alert-dialog-header"
            {...props}
        />
    );
}

export function AlertDialogFooter({
    className,
    variant = "default",
    ...props
}: React.ComponentProps<"div"> & {
    variant?: "default" | "bare";
}): React.ReactElement {
    return (
        <div
            className={cn(
                OVERLAY_FOOTER,
                variant === "default" && OVERLAY_FOOTER_FILLED,
                variant === "bare" && "pb-lg",
                className,
            )}
            data-slot="alert-dialog-footer"
            {...props}
        />
    );
}

export function AlertDialogTitle({
    className,
    ...props
}: AlertDialogPrimitive.Title.Props): React.ReactElement {
    return (
        <AlertDialogPrimitive.Title
            className={cn(OVERLAY_TITLE, className)}
            data-slot="alert-dialog-title"
            {...props}
        />
    );
}

export function AlertDialogDescription({
    className,
    ...props
}: AlertDialogPrimitive.Description.Props): React.ReactElement {
    return (
        <AlertDialogPrimitive.Description
            className={cn(OVERLAY_DESCRIPTION, className)}
            data-slot="alert-dialog-description"
            {...props}
        />
    );
}

export function AlertDialogClose(
    props: AlertDialogPrimitive.Close.Props,
): React.ReactElement {
    return (
        <AlertDialogPrimitive.Close data-slot="alert-dialog-close" {...props} />
    );
}

export type { AlertDialogPopupProps } from "@/components/ui/alert-dialog-popup";
export {
    AlertDialogPrimitive,
    AlertDialogPopup,
    AlertDialogBackdrop as AlertDialogOverlay,
    AlertDialogPopup as AlertDialogContent,
};
