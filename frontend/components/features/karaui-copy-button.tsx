"use client";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { KarauiSwapIcon } from "@/components/ui/karaui-swap-icon";
import { announce } from "@/lib/announce";
import { COPY_FAILED, COPY_FEEDBACK_MS } from "@/lib/constants";
import { WALLET_COPY } from "@/lib/preview/copy";
import { KW_ICON_BTN } from "@/lib/ui/karaui-wallet";
import { cn } from "@/lib/utils/cn";

type KarauiCopyButtonProps = { value: string; className?: string };

export function KarauiCopyButton({ value, className }: KarauiCopyButtonProps) {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return;
        const timer = window.setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
        return () => window.clearTimeout(timer);
    }, [copied]);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            announce(WALLET_COPY.copied);
        } catch {
            announce(COPY_FAILED, "assertive");
        }
    };
    return (
        <button
            type="button"
            aria-label={copied ? WALLET_COPY.copied : WALLET_COPY.copyAddress}
            onClick={(event) => {
                event.stopPropagation();
                void copy();
            }}
            className={cn(KW_ICON_BTN, "size-7", className)}
        >
            <KarauiSwapIcon value={copied ? "check" : "copy"} className="size-3.5">
                <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} strokeWidth={1.8} className={cn("size-3.5", copied && "text-success")} />
            </KarauiSwapIcon>
        </button>
    );
}
