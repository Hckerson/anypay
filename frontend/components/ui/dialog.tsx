"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";

import { DialogPopup } from "@/components/ui/dialog-popup";
import {
    OVERLAY_BACKDROP,
    OVERLAY_DESCRIPTION,
    OVERLAY_FOOTER,
    OVERLAY_FOOTER_FILLED,
    OVERLAY_TITLE,
    OVERLAY_VIEWPORT,
} from "@/components/ui/overlay-classes";
import { cn } from "@/lib/utils/cn";

export const DialogCreateHandle: typeof DialogPrimitive.createHandle =
    DialogPrimitive.createHandle;

export const Dialog: typeof DialogPrimitive.Root = DialogPrimitive.Root;

export const DialogPortal: typeof DialogPrimitive.Portal =
    DialogPrimitive.Portal;

export function DialogTrigger(
    props: DialogPrimitive.Trigger.Props,
): React.ReactElement {
    return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

export function DialogClose(
    props: DialogPrimitive.Close.Props,
): React.ReactElement {
    return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export function DialogBackdrop({
    className,
    ...props
}: DialogPrimitive.Backdrop.Props): React.ReactElement {
    return (
        <DialogPrimitive.Backdrop
            className={cn(OVERLAY_BACKDROP, className)}
            data-slot="dialog-backdrop"
            {...props}
        />
    );
}

export function DialogViewport({
    className,
    ...props
}: DialogPrimitive.Viewport.Props): React.ReactElement {
    return (
        <DialogPrimitive.Viewport
            className={cn(OVERLAY_VIEWPORT, className)}
            data-slot="dialog-viewport"
            {...props}
        />
    );
}

export function DialogHeader({
    className,
    render,
    ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
    const defaultProps = {
        className: cn(
            "flex flex-col gap-sm p-lg in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pb-3 max-sm:pb-md",
            className,
        ),
        "data-slot": "dialog-header",
    };

    return useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(defaultProps, props),
        render,
    });
}

export function DialogFooter({
    className,
    variant = "default",
    render,
    ...props
}: useRender.ComponentProps<"div"> & {
    variant?: "default" | "bare";
}): React.ReactElement {
    const defaultProps = {
        className: cn(
            OVERLAY_FOOTER,
            variant === "default" && OVERLAY_FOOTER_FILLED,
            variant === "bare" &&
                "in-[[data-slot=dialog-popup]:has([data-slot=dialog-panel])]:pt-3 pt-md pb-lg",
            className,
        ),
        "data-slot": "dialog-footer",
    };

    return useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(defaultProps, props),
        render,
    });
}

export function DialogTitle({
    className,
    ...props
}: DialogPrimitive.Title.Props): React.ReactElement {
    return (
        <DialogPrimitive.Title
            className={cn(OVERLAY_TITLE, className)}
            data-slot="dialog-title"
            {...props}
        />
    );
}

export function DialogDescription({
    className,
    ...props
}: DialogPrimitive.Description.Props): React.ReactElement {
    return (
        <DialogPrimitive.Description
            className={cn(OVERLAY_DESCRIPTION, className)}
            data-slot="dialog-description"
            {...props}
        />
    );
}

export { DialogPanel } from "@/components/ui/dialog-panel";
export type { DialogPopupProps } from "@/components/ui/dialog-popup";
export {
    DialogPrimitive,
    DialogPopup,
    DialogBackdrop as DialogOverlay,
    DialogPopup as DialogContent,
};
