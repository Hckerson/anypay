"use client";

import { useRef, useState } from "react";
import { SafetyReasons } from "@/components/features/pay/safety-reasons";
import {
    type AlertDialogPopupProps,
    AlertDialog,
    AlertDialogClose,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogPopup,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import type { SafetyReasonDto } from "@/lib/contract/schemas";
import { RISKY_CONFIRM_COPY } from "@/lib/pay/picker-constants";

type RiskyConfirmDialogProps = {
    open: boolean;
    token: string;
    reasons: SafetyReasonDto[];
    onConfirm: () => void;
    onCancel: () => void;
    finalFocus?: AlertDialogPopupProps["finalFocus"];
};

export function RiskyConfirmDialog({
    open,
    token,
    reasons,
    onConfirm,
    onCancel,
    finalFocus,
}: RiskyConfirmDialogProps) {
    const safeRef = useRef<HTMLButtonElement>(null);
    const [acknowledged, setAcknowledged] = useState(false);

    return (
        <AlertDialog
            open={open}
            onOpenChange={(next) => {
                if (!next) onCancel();
            }}
            onOpenChangeComplete={(next) => {
                if (!next) setAcknowledged(false);
            }}
        >
            <AlertDialogPopup initialFocus={safeRef} finalFocus={finalFocus}>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        {RISKY_CONFIRM_COPY.title}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {RISKY_CONFIRM_COPY.body}
                    </AlertDialogDescription>
                    <span className="flex flex-col gap-(--gaps-xs) text-start">
                        <span className="text-text font-mono text-sm">
                            {token}
                        </span>
                        <SafetyReasons reasons={reasons} />
                    </span>
                    <Field>
                        <FieldLabel className="min-h-touch-min text-text flex cursor-pointer items-center gap-(--gaps-sm) text-start text-sm">
                            <Checkbox
                                tone="error"
                                checked={acknowledged}
                                onCheckedChange={(checked) =>
                                    setAcknowledged(checked)
                                }
                            />
                            {RISKY_CONFIRM_COPY.acknowledge}
                        </FieldLabel>
                    </Field>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogClose
                        render={
                            <Button
                                ref={safeRef}
                                emphasis="strong"
                                tone="accent"
                            />
                        }
                    >
                        {RISKY_CONFIRM_COPY.cancel}
                    </AlertDialogClose>
                    <Button
                        emphasis="soft"
                        tone="danger"
                        disabled={!acknowledged}
                        onClick={onConfirm}
                    >
                        {RISKY_CONFIRM_COPY.confirm}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogPopup>
        </AlertDialog>
    );
}
