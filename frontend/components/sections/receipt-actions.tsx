"use client";

import { Link01Icon, PrinterIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { KarauiButton, KarauiButtonLink } from "@/components/ui/karaui-button";
import { KarauiStatefulButton } from "@/components/ui/karaui-stateful-button";
import { announce } from "@/lib/announce";
import { COPY_FEEDBACK_MS } from "@/lib/constants";
import { RECEIPT_COPY } from "@/lib/receipt/constants";
import type { ReceiptSheetModel } from "@/lib/receipt/sheet";
import { KARAUI_ICON, type KarauiButtonState } from "@/lib/ui/karaui";

export function ReceiptActions({ pay }: { pay: ReceiptSheetModel["pay"] }) {
    const [copyState, setCopyState] = useState<KarauiButtonState>("idle");
    useEffect(() => {
        if (copyState !== "success") return;
        const timer = setTimeout(() => setCopyState("idle"), COPY_FEEDBACK_MS);
        return () => clearTimeout(timer);
    }, [copyState]);

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopyState("success");
        } catch {
            setCopyState("error");
            announce(RECEIPT_COPY.copyFailed, "assertive");
        }
    };

    return (
        <footer className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4 print:hidden">
            <KarauiButton size="sm" variant="ghost" onClick={() => window.print()}>
                <HugeiconsIcon icon={PrinterIcon} className={KARAUI_ICON} aria-hidden />
                {RECEIPT_COPY.print}
            </KarauiButton>
            <KarauiStatefulButton
                size="sm"
                variant="secondary"
                state={copyState}
                icon={<HugeiconsIcon icon={Link01Icon} className={KARAUI_ICON} aria-hidden />}
                successText={RECEIPT_COPY.linkCopied}
                errorText={RECEIPT_COPY.copyRetry}
                onClick={() => void copyLink()}
            >
                {RECEIPT_COPY.copyLink}
            </KarauiStatefulButton>
            {pay ? (
                <KarauiButtonLink size="sm" href={pay.href}>
                    {pay.label}
                </KarauiButtonLink>
            ) : null}
        </footer>
    );
}
