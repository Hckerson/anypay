"use client";

import { Copy01Icon, CreditCardIcon, Invoice01Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { WALLET_COPY } from "@/lib/preview/copy";
import type { PreviewAction } from "@/lib/types/preview";
import { KARAUI_SPRING_PRESS } from "@/lib/ui/karaui";
import { KARAUI_TAP_SCALE, KW_ACTION, KW_ACTION_ICON, KW_ACTION_LABEL, KW_ACTIONS } from "@/lib/ui/karaui-wallet";

const ACTIONS = [
    { key: "preview", label: WALLET_COPY.actions.preview, icon: ViewIcon },
    { key: "payBill", label: WALLET_COPY.actions.payBill, icon: CreditCardIcon },
    { key: "invoice", label: WALLET_COPY.actions.invoice, icon: Invoice01Icon },
    { key: "copy", label: WALLET_COPY.actions.copy, icon: Copy01Icon },
] as const;

type KarauiWalletActionsProps = { onAction: (action: PreviewAction) => void; disabled: ReadonlySet<PreviewAction> };

export function KarauiWalletActions({ onAction, disabled }: KarauiWalletActionsProps) {
    const reduce = usePrefersReducedMotion();
    return (
        <div className={KW_ACTIONS}>
            {ACTIONS.map(({ key, label, icon }) => (
                <motion.button
                    key={key}
                    type="button"
                    onClick={() => onAction(key)}
                    disabled={disabled.has(key)}
                    whileTap={reduce ? undefined : { scale: KARAUI_TAP_SCALE }}
                    transition={KARAUI_SPRING_PRESS}
                    className={KW_ACTION}
                >
                    <span className={KW_ACTION_ICON}>
                        <HugeiconsIcon icon={icon} strokeWidth={1.8} className="size-5" aria-hidden />
                    </span>
                    <span className={KW_ACTION_LABEL}>{label}</span>
                </motion.button>
            ))}
        </div>
    );
}
