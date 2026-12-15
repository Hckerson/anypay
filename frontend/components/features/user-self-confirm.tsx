"use client";

import { useRef, useState } from "react";
import { AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import type { SelfChangeKind } from "@/lib/types/users";
import { DEVL_PRESS } from "@/lib/ui/admin-users";

type UserSelfConfirmProps = { kind: SelfChangeKind | null; onCancel: () => void; onConfirm: () => void };

export function UserSelfConfirm({ kind, onCancel, onConfirm }: UserSelfConfirmProps) {
    const keepRef = useRef<HTMLButtonElement>(null);
    const [shown, setShown] = useState<SelfChangeKind>(kind ?? "demote");
    if (kind && kind !== shown) setShown(kind);
    const copy = USER_DETAIL_COPY.selfConfirm[shown];
    return (
        <AlertDialog open={kind !== null} onOpenChange={(open) => !open && onCancel()}>
            <AlertDialogPopup initialFocus={keepRef} className="sm:max-w-sm">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-balance">{copy.title}</AlertDialogTitle>
                    <AlertDialogDescription className="text-pretty">{copy.body}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogClose ref={keepRef} render={<Button className={DEVL_PRESS} size="sm" variant="outline" />}>
                        {copy.keep}
                    </AlertDialogClose>
                    <Button className={DEVL_PRESS} size="sm" variant="destructive" onClick={onConfirm}>
                        {copy.confirm}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogPopup>
        </AlertDialog>
    );
}
