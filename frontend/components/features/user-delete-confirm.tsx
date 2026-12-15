"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useRef, useState } from "react";
import { AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { NdekoField, NdekoFieldLabel } from "@/components/ui/ndeko-field";
import { NdekoInput } from "@/components/ui/ndeko-input";
import { NdekoStatusOrb } from "@/components/ui/ndeko-status-orb";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import { DEVL_ICONS } from "@/lib/ui/admin-users-icons";
import { NDEKO_BUTTON_SIZE, NDEKO_BUTTON_VARIANT } from "@/lib/ui/ndeko";

type UserDeleteConfirmProps = {
    open: boolean;
    name: string;
    confirmBy: "name" | "email" | "wallet";
    confirmText: string;
    busy: boolean;
    error: string | null;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
};

export function UserDeleteConfirm({ open, name, confirmBy, confirmText, busy, error, onOpenChange, onConfirm }: UserDeleteConfirmProps) {
    const cancelRef = useRef<HTMLButtonElement>(null);
    const [typedName, setTypedName] = useState("");
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
        setWasOpen(open);
        if (open) setTypedName("");
    }
    const isConfirmed = typedName === confirmText;
    const copy = USER_DETAIL_COPY.remove;
    return (
        <AlertDialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
            <AlertDialogPopup initialFocus={cancelRef} className="sm:max-w-md">
                <div className="flex flex-col items-center gap-4 px-6 pt-6">
                    <NdekoStatusOrb tone="error" glyph={<HugeiconsIcon icon={DEVL_ICONS.trash} strokeWidth={2.25} />} />
                    <AlertDialogHeader className="px-8 pt-0 text-center">
                        <AlertDialogTitle className="text-balance">{copy.title(name)}</AlertDialogTitle>
                        <AlertDialogDescription className="text-pretty">
                            {copy.body} <span className="font-medium text-foreground">{name}</span>.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                </div>
                <NdekoField className="px-6 pt-4">
                    <NdekoFieldLabel>{copy.label(confirmBy)}</NdekoFieldLabel>
                    <NdekoInput autoComplete="off" spellCheck={false} placeholder={confirmText} value={typedName} onChange={(event) => setTypedName(event.currentTarget.value)} />
                    {error ? (
                        <p role="alert" className="text-caption text-error">
                            {error}
                        </p>
                    ) : null}
                </NdekoField>
                <AlertDialogFooter>
                    <AlertDialogClose
                        ref={cancelRef}
                        disabled={busy}
                        render={<Button {...NDEKO_BUTTON_VARIANT.outline} size={NDEKO_BUTTON_SIZE.lg} ripple={false} className="flex-1" />}
                    >
                        {copy.cancel}
                    </AlertDialogClose>
                    <Button
                        {...NDEKO_BUTTON_VARIANT.destructive}
                        size={NDEKO_BUTTON_SIZE.lg}
                        ripple={false}
                        className="flex-1"
                        disabled={!isConfirmed}
                        loading={busy}
                        onClick={onConfirm}
                    >
                        {copy.confirm}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogPopup>
        </AlertDialog>
    );
}
