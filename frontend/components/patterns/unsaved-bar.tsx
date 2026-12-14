"use client";

import { AnimatePresence, motion } from "motion/react";
import { UnsavedBarSave } from "@/components/patterns/unsaved-bar-save";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { NdekoWordRoll } from "@/components/ui/ndeko-word-roll";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { UNSAVED_COPY } from "@/lib/settings/profile-copy";
import type { SaveStatus } from "@/lib/types/settings";
import { barVariantsOf, UNSAVED_BAR, UNSAVED_BAR_DOCK, UNSAVED_BAR_TEXT } from "@/lib/ui/settings";

type UnsavedBarProps = {
    isShown: boolean;
    status: SaveStatus;
    changeCount: number;
    message?: string;
    onDiscard: () => void;
    onSave: () => void;
};

export function UnsavedBar({ isShown, status, changeCount, message, onDiscard, onSave }: UnsavedBarProps) {
    const variants = barVariantsOf(usePrefersReducedMotion());
    const text = message ?? (status === "saved" ? UNSAVED_COPY.allSaved : UNSAVED_COPY.changes(changeCount));

    return (
        <div className={UNSAVED_BAR_DOCK}>
            <AnimatePresence initial={false}>
                {isShown && (
                    <motion.div key="unsaved-bar" role="region" aria-label={UNSAVED_COPY.region} variants={variants} initial="enter" animate="visible" exit="exit" className={UNSAVED_BAR}>
                        <p role="status" className={UNSAVED_BAR_TEXT}>
                            <NdekoWordRoll text={text} value={changeCount} />
                        </p>
                        <NdekoButton variant="ghost" size="sm" disabled={status !== "idle"} onClick={onDiscard}>
                            {UNSAVED_COPY.discard}
                        </NdekoButton>
                        <UnsavedBarSave status={status} onSave={onSave} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
