"use client";

import { Copy01Icon, PrinterIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { announce } from "@/lib/announce";
import { COPY_FEEDBACK_MS, ICON_STROKE_WIDTH } from "@/lib/constants";
import { RECEIPT_COPY } from "@/lib/receipt/constants";

export function ReceiptActions() {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
        return () => clearTimeout(timer);
    }, [copied]);

    const copyLink = () => {
        Promise.resolve()
            .then(() => navigator.clipboard.writeText(location.href))
            .then(
                () => {
                    setCopied(true);
                    announce(RECEIPT_COPY.linkCopied);
                },
                () => announce(RECEIPT_COPY.copyFailed, "assertive"),
            );
    };

    return (
        <div className="flex flex-wrap gap-sm print:hidden">
            <Button
                emphasis="outline"
                tone="neutral"
                onClick={copyLink}
                data-copied={copied || undefined}
                iconStart={
                    <HugeiconsIcon
                        aria-hidden
                        icon={copied ? Tick02Icon : Copy01Icon}
                        strokeWidth={ICON_STROKE_WIDTH}
                    />
                }
            >
                {copied ? RECEIPT_COPY.linkCopied : RECEIPT_COPY.copyLink}
            </Button>
            <Button
                emphasis="quiet"
                tone="neutral"
                onClick={() => print()}
                iconStart={
                    <HugeiconsIcon
                        aria-hidden
                        icon={PrinterIcon}
                        strokeWidth={ICON_STROKE_WIDTH}
                    />
                }
            >
                {RECEIPT_COPY.print}
            </Button>
        </div>
    );
}
