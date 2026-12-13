"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { TIME_FORMAT_SAMPLE } from "@/lib/settings/region";
import type { TimeFormat } from "@/lib/types/settings";
import { SETTINGS_SWAP, sampleVariantsOf } from "@/lib/ui/settings";

export function TimeSample({ format }: { format: TimeFormat }) {
    const variants = sampleVariantsOf(usePrefersReducedMotion());

    return (
        <span className="relative block">
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={format} variants={variants} initial="enter" animate="visible" exit="exit" transition={SETTINGS_SWAP} className="block">
                    {TIME_FORMAT_SAMPLE[format]}
                </motion.span>
            </AnimatePresence>
        </span>
    );
}
