"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import {
    OVERLAY_BACKDROP,
    OVERLAY_CLOSE,
    OVERLAY_POPUP,
    OVERLAY_POPUP_SHEET,
    OVERLAY_VIEWPORT,
    OVERLAY_VIEWPORT_SHEET,
} from "@/components/ui/overlay-classes";
import { CLOSE_LABEL, ICON_STROKE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

export type DialogPopupProps = DialogPrimitive.Popup.Props & {
    showCloseButton?: boolean;
    bottomStickOnMobile?: boolean;
    closeProps?: DialogPrimitive.Close.Props;
    portalProps?: DialogPrimitive.Portal.Props;
};

export function DialogPopup({
    className,
    children,
    showCloseButton = true,
    bottomStickOnMobile = true,
    closeProps,
    portalProps,
    ...props
}: DialogPopupProps): React.ReactElement {
    return (
        <DialogPrimitive.Portal {...portalProps}>
            <DialogPrimitive.Backdrop
                className={cn(OVERLAY_BACKDROP)}
                data-slot="dialog-backdrop"
            />
            <DialogPrimitive.Viewport
                className={cn(
                    OVERLAY_VIEWPORT,
                    bottomStickOnMobile && OVERLAY_VIEWPORT_SHEET,
                )}
                data-slot="dialog-viewport"
            >
                <DialogPrimitive.Popup
                    className={cn(
                        OVERLAY_POPUP,
                        bottomStickOnMobile && OVERLAY_POPUP_SHEET,
                        className,
                    )}
                    data-slot="dialog-popup"
                    {...props}
                >
                    {children}
                    {showCloseButton && (
                        <DialogPrimitive.Close
                            aria-label={CLOSE_LABEL}
                            data-slot="dialog-close"
                            render={
                                <Button
                                    emphasis="quiet"
                                    tone="neutral"
                                    size="sm"
                                    className={OVERLAY_CLOSE}
                                />
                            }
                            {...closeProps}
                        >
                            <HugeiconsIcon
                                icon={Cancel01Icon}
                                strokeWidth={ICON_STROKE_WIDTH}
                                className="size-icon-sm"
                                aria-hidden
                            />
                        </DialogPrimitive.Close>
                    )}
                </DialogPrimitive.Popup>
            </DialogPrimitive.Viewport>
        </DialogPrimitive.Portal>
    );
}
