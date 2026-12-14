"use client";

import { useRef, useState } from "react";
import { AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { DEVL_PRESS } from "@/lib/ui/admin-users";

type UserRemoveConfirmProps = { names: string[] | null; busy: boolean; onCancel: () => void; onConfirm: () => void };

export function UserRemoveConfirm({ names, busy, onCancel, onConfirm }: UserRemoveConfirmProps) {
    const cancelRef = useRef<HTMLButtonElement>(null);
    const [shown, setShown] = useState(names ?? []);
    if (names && names !== shown) setShown(names);
    const copy = USERS_COPY.confirm;
    return (
        <AlertDialog open={names !== null} onOpenChange={(open) => !open && !busy && onCancel()}>
            <AlertDialogPopup initialFocus={cancelRef} className="sm:max-w-sm">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-balance">{copy.title(shown.length, shown[0] ?? "")}</AlertDialogTitle>
                    <AlertDialogDescription className="text-pretty">{copy.body(shown.length)}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogClose ref={cancelRef} disabled={busy} render={<Button className={DEVL_PRESS} size="sm" variant="outline" />}>
                        {copy.cancel}
                    </AlertDialogClose>
                    <Button className={DEVL_PRESS} size="sm" variant="destructive" loading={busy} onClick={onConfirm}>
                        {copy.confirm}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogPopup>
        </AlertDialog>
    );
}
