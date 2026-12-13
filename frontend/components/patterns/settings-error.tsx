"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { errorVariantsOf, SETTINGS_ERROR } from "@/lib/ui/settings";

export function SettingsError({ id, error }: { id: string; error?: string | null }) {
    const variants = errorVariantsOf(usePrefersReducedMotion());

    return (
        <AnimatePresence initial={false}>
            {error && (
                <motion.p key="error" id={id} variants={variants} initial="enter" animate="visible" exit="exit" className={SETTINGS_ERROR}>
                    <span className="block pt-1.5">{error}</span>
                </motion.p>
            )}
        </AnimatePresence>
    );
}
