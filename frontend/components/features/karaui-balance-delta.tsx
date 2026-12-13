"use client";

import { ArrowDownRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { fmtMoney } from "@/lib/preview/format";
import { KARAUI_DELTA_FADE, KW_DELTA, KW_DELTA_SLOT, KW_DELTA_TONE } from "@/lib/ui/karaui-wallet";
import { cn } from "@/lib/utils/cn";

type KarauiBalanceDeltaProps = { amount: number | null; label: string };

export function KarauiBalanceDelta({ amount, label }: KarauiBalanceDeltaProps) {
    const reduce = usePrefersReducedMotion();
    const up = (amount ?? 0) > 0;
    return (
        <div className={KW_DELTA_SLOT}>
            <AnimatePresence mode="wait">
                {amount ? (
                    <motion.span
                        key={amount.toFixed(2)}
                        initial={{ opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: reduce ? 0 : -6, scale: reduce ? 1 : 0.9 }}
                        transition={KARAUI_DELTA_FADE}
                        className={cn(KW_DELTA, KW_DELTA_TONE[up ? "up" : "down"])}
                    >
                        <HugeiconsIcon icon={up ? ArrowUpRight01Icon : ArrowDownRight01Icon} strokeWidth={2} className="size-3.5" aria-hidden />
                        {up ? "+" : "-"}
                        {fmtMoney(Math.abs(amount))}
                        <span className="sr-only">{` ${label}`}</span>
                    </motion.span>
                ) : null}
            </AnimatePresence>
        </div>
    );
}
