"use client";

import { DesignSection } from "@/components/design/design-section";
import { AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPopup, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { ToastProvider } from "@/components/ui/toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DESIGN_COPY, LAYER_COPY as C } from "@/lib/design/copy";
import { DESIGN_WRAP } from "@/lib/ui/design-page";
import { toastManager } from "@/lib/ui/toast";

export function DesignLayers() {
    const copy = DESIGN_COPY.sections.layers;
    return (
        <DesignSection id="layers" title={copy.title} note={copy.note}>
            <ToastProvider>
                <TooltipProvider>
                    <div className={DESIGN_WRAP}>
                        <DropdownMenu>
                            <DropdownMenuTrigger data-demo="menu" render={<Button variant="outline" />}>{C.menu}</DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48">
                                {C.menuItems.map((item) => (
                                    <DropdownMenuItem key={item}>{item}</DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Popover>
                            <PopoverTrigger data-demo="popover" render={<Button variant="outline" />}>{C.popover}</PopoverTrigger>
                            <PopoverContent align="start">
                                <PopoverTitle>{C.popoverTitle}</PopoverTitle>
                                <PopoverDescription>{C.popoverBody}</PopoverDescription>
                            </PopoverContent>
                        </Popover>
                        <Tooltip>
                            <TooltipTrigger data-demo="tooltip" render={<Button variant="outline" />}>{C.tooltip}</TooltipTrigger>
                            <TooltipContent>{C.tooltipBody}</TooltipContent>
                        </Tooltip>
                        <Dialog>
                            <DialogTrigger data-demo="dialog" render={<Button variant="outline" />}>{C.dialog}</DialogTrigger>
                            <DialogPopup showCloseButton>
                                <DialogHeader>
                                    <DialogTitle>{C.dialogTitle}</DialogTitle>
                                    <DialogDescription>{C.dialogBody}</DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <DialogClose render={<Button variant="ghost" />}>{C.cancel}</DialogClose>
                                    <DialogClose render={<Button />}>{C.confirm}</DialogClose>
                                </DialogFooter>
                            </DialogPopup>
                        </Dialog>
                        <AlertDialog>
                            <AlertDialogTrigger data-demo="alert" render={<Button variant="destructive-outline" />}>{C.alert}</AlertDialogTrigger>
                            <AlertDialogPopup>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>{C.alertTitle}</AlertDialogTitle>
                                    <AlertDialogDescription>{C.alertBody}</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogClose render={<Button variant="ghost" />}>{C.cancel}</AlertDialogClose>
                                    <AlertDialogClose render={<Button variant="destructive" />}>{C.remove}</AlertDialogClose>
                                </AlertDialogFooter>
                            </AlertDialogPopup>
                        </AlertDialog>
                        <Button data-demo="toast" variant="outline" onClick={() => toastManager.add({ title: C.toastTitle, description: C.toastBody, type: "success" })}>
                            {C.toast}
                        </Button>
                    </div>
                </TooltipProvider>
            </ToastProvider>
        </DesignSection>
    );
}
