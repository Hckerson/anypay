"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import type { ReceiptStamp as Stamp } from "@/lib/receipt/sheet";
import { KARAUI_FADE, KARAUI_SPRING_SWAP } from "@/lib/ui/karaui";
import { RECEIPT_STAMP_LAND_DELAY, RECEIPT_STAMP_PRINT, RECEIPT_STAMP_TONE } from "@/lib/ui/receipt";
import { cn } from "@/lib/utils/cn";

export function ReceiptStamp({ stamp }: { stamp: Stamp }) {
    const reduce = usePrefersReducedMotion();
    const lands = stamp.tone === "success";
    return (
        <div aria-hidden className="pointer-events-none absolute top-1/2 end-6 -translate-y-1/2 -rotate-12">
            <AnimatePresence initial={lands}>
                <motion.span
                    key={stamp.label}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, transition: KARAUI_FADE.fast }}
                    transition={reduce ? KARAUI_FADE.normal : { ...KARAUI_SPRING_SWAP, delay: lands ? RECEIPT_STAMP_LAND_DELAY : 0 }}
                    onAnimationComplete={() => lands && dispatchEvent(new CustomEvent("wow:moment", { detail: { name: "receipt-stamp" } }))}
                    className={cn("block rounded-lg border-2 px-3 py-0.5 text-h4 font-black tracking-stamp", RECEIPT_STAMP_TONE[stamp.tone], "bg-card print:bg-print-paper", RECEIPT_STAMP_PRINT)}
                >
                    {stamp.label}
                </motion.span>
            </AnimatePresence>
        </div>
    );
}
