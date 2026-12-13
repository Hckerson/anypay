"use client";

import { KitSpecimen } from "@/components/features/kit-specimen";
import { KitDisclosure } from "@/components/sections/kit-disclosure";
import {
    AlertDialog,
    AlertDialogClose,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogPopup,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogPopup, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "@/components/ui/popover";
import { AnchoredToastProvider } from "@/components/ui/anchored-toast";
import { ToastProvider } from "@/components/ui/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { KIT_OVERLAY } from "@/lib/data/kit";
import { KIT_SPECIMENS } from "@/lib/kit/constants";
import { anchoredToastManager, toastManager } from "@/lib/ui/toast";

export function KitOverlayPopups() {
    const { dialog, alertDialog, popover, tooltip, collapsible, toast } = KIT_SPECIMENS;
    return (
        <ToastProvider>
            <AnchoredToastProvider>
            <KitSpecimen name={dialog.name} source={dialog.source}>
                <Dialog>
                    <DialogTrigger render={<Button variant="outline" />}>{KIT_OVERLAY.open}</DialogTrigger>
                    <DialogPopup showCloseButton>
                        <DialogHeader>
                            <DialogTitle>{KIT_OVERLAY.dialogTitle}</DialogTitle>
                            <DialogDescription>{KIT_OVERLAY.dialogBody}</DialogDescription>
                        </DialogHeader>
                    </DialogPopup>
                </Dialog>
            </KitSpecimen>
            <KitSpecimen name={alertDialog.name} source={alertDialog.source}>
                <AlertDialog>
                    <AlertDialogTrigger render={<Button variant="outline" />}>{KIT_OVERLAY.alertConfirm}</AlertDialogTrigger>
                    <AlertDialogPopup>
                        <AlertDialogHeader>
                            <AlertDialogTitle>{KIT_OVERLAY.alertTitle}</AlertDialogTitle>
                            <AlertDialogDescription>{KIT_OVERLAY.alertBody}</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogClose render={<Button variant="ghost" />}>{KIT_OVERLAY.alertKeep}</AlertDialogClose>
                            <AlertDialogClose render={<Button />}>{KIT_OVERLAY.alertConfirm}</AlertDialogClose>
                        </AlertDialogFooter>
                    </AlertDialogPopup>
                </AlertDialog>
            </KitSpecimen>
            <KitSpecimen name={popover.name} source={popover.source}>
                <Popover>
                    <PopoverTrigger render={<Button variant="outline" />}>{KIT_OVERLAY.open}</PopoverTrigger>
                    <PopoverContent className="max-w-72">
                        <PopoverDescription>{KIT_OVERLAY.popoverBody}</PopoverDescription>
                    </PopoverContent>
                </Popover>
            </KitSpecimen>
            <KitSpecimen name={tooltip.name} source={tooltip.source}>
                <Tooltip>
                    <TooltipTrigger render={<Button variant="outline" />}>{KIT_OVERLAY.open}</TooltipTrigger>
                    <TooltipContent>{KIT_OVERLAY.tooltip}</TooltipContent>
                </Tooltip>
            </KitSpecimen>
            <KitSpecimen name={collapsible.name} source={collapsible.source} className="block">
                <KitDisclosure />
            </KitSpecimen>
            <KitSpecimen name={toast.name} source={toast.source}>
                <Button
                    variant="outline"
                    onClick={() => toastManager.add({ type: "success", title: KIT_OVERLAY.toastTitle, description: KIT_OVERLAY.toastBody })}
                >
                    {KIT_OVERLAY.toastFire}
                </Button>
                <Button
                    variant="outline"
                    data-kit="anchored-toast"
                    onClick={(event) =>
                        anchoredToastManager.add({
                            title: KIT_OVERLAY.anchoredTitle,
                            positionerProps: { anchor: event.currentTarget },
                            data: { tooltipStyle: true },
                        })
                    }
                >
                    {KIT_OVERLAY.anchoredFire}
                </Button>
            </KitSpecimen>
            </AnchoredToastProvider>
        </ToastProvider>
    );
}
