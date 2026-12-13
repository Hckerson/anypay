"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import type { ReceiptStamp as Stamp } from "@/lib/receipt/sheet";
import { KARAUI_FADE, KARAUI_SPRING_SWAP } from "@/lib/ui/karaui";
import { RECEIPT_STAMP_TONE } from "@/lib/ui/receipt";
import { cn } from "@/lib/utils/cn";

export function ReceiptStamp({ stamp }: { stamp: Stamp }) {
    const reduce = usePrefersReducedMotion();
    return (
        <div aria-hidden className="pointer-events-none absolute top-16 end-8 -rotate-12 print:top-20">
            <AnimatePresence initial={false}>
                <motion.span
                    key={stamp.label}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, transition: KARAUI_FADE.fast }}
                    transition={reduce ? KARAUI_FADE.normal : KARAUI_SPRING_SWAP}
                    className={cn("block rounded-lg border-2 px-3 py-0.5 text-h4 font-black tracking-stamp", RECEIPT_STAMP_TONE[stamp.tone])}
                >
                    {stamp.label}
                </motion.span>
            </AnimatePresence>
        </div>
    );
}
