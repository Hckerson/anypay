"use client";

import { AnimatePresence, motion } from "motion/react";
import { KarauiBadge } from "@/components/ui/karaui-badge";
import type { StatusTone } from "@/lib/bill/constants";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { KARAUI_FADE, KARAUI_SPRING_SWAP } from "@/lib/ui/karaui";
import { KARAUI_TONE_VARIANT } from "@/lib/ui/karaui-badge";

type ReceiptStatusBadgeProps = { label: string; tone: StatusTone };

export function ReceiptStatusBadge({ label, tone }: ReceiptStatusBadgeProps) {
    const reduce = usePrefersReducedMotion();
    return (
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
                key={label}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: reduce ? 1 : 0.8, transition: KARAUI_FADE.fast }}
                transition={reduce ? KARAUI_FADE.fast : KARAUI_SPRING_SWAP}
            >
                <KarauiBadge variant={KARAUI_TONE_VARIANT[tone]} dot={tone === "error" ? "pulse" : true}>
                    {label}
                </KarauiBadge>
            </motion.span>
        </AnimatePresence>
    );
}
