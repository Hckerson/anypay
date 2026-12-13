"use client";

import { AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DISCARD_DIALOG } from "@/lib/settings/constants";

type SettingsDiscardDialogProps = { open: boolean; onKeep: () => void; onDiscard: () => void };

export function SettingsDiscardDialog({ open, onKeep, onDiscard }: SettingsDiscardDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={(next) => !next && onKeep()}>
            <AlertDialogPopup>
                <AlertDialogHeader>
                    <AlertDialogTitle>{DISCARD_DIALOG.title}</AlertDialogTitle>
                    <AlertDialogDescription>{DISCARD_DIALOG.body}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogClose render={<Button variant="outline" />}>{DISCARD_DIALOG.keep}</AlertDialogClose>
                    <Button variant="destructive" onClick={onDiscard}>
                        {DISCARD_DIALOG.discard}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogPopup>
        </AlertDialog>
    );
}
