"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { UNSAVED_COPY } from "@/lib/settings/profile-copy";
import { dotVariantsOf, SETTINGS_DOT } from "@/lib/ui/settings";

export function SettingsTabsDot({ isShown }: { isShown: boolean }) {
    const variants = dotVariantsOf(usePrefersReducedMotion());

    return (
        <AnimatePresence initial={false}>
            {isShown && (
                <motion.span key="dot" variants={variants} initial="enter" animate="visible" exit="exit" className={SETTINGS_DOT}>
                    <span className="sr-only">{UNSAVED_COPY.dot}</span>
                </motion.span>
            )}
        </AnimatePresence>
    );
}
