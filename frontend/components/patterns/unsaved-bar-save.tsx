"use client";

import { LoaderCircleIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { NdekoAnimatedSize } from "@/components/ui/ndeko-animated-size";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { SAVE_LABEL, SAVED_MESSAGE } from "@/lib/settings/constants";
import { UNSAVED_COPY } from "@/lib/settings/profile-copy";
import type { SaveStatus } from "@/lib/types/settings";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { SETTINGS_SWAP, swapVariantsOf } from "@/lib/ui/settings";

const LABELS: Record<SaveStatus, string> = { idle: SAVE_LABEL, saving: UNSAVED_COPY.saving, saved: SAVED_MESSAGE };

const GLYPHS = {
    saving: <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className="animate-spin" />,
    saved: <HugeiconsIcon icon={Tick02Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />,
} as const;

export function UnsavedBarSave({ status, onSave }: { status: SaveStatus; onSave: () => void }) {
    const variants = swapVariantsOf(usePrefersReducedMotion());
    const label = LABELS[status];
    const glyph = status === "idle" ? null : GLYPHS[status];

    return (
        <NdekoButton size="sm" disabled={status !== "idle"} focusableWhenDisabled onClick={onSave} className="data-disabled:opacity-100!">
            <NdekoAnimatedSize as="span" axis="width" contentClassName="relative flex items-center gap-1.5">
                <AnimatePresence mode="popLayout" initial={false}>
                    {glyph && (
                        <motion.span key={status} variants={variants} initial="enter" animate="visible" exit="exit" transition={SETTINGS_SWAP} className="flex">
                            {glyph}
                        </motion.span>
                    )}
                </AnimatePresence>
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={label} variants={variants} initial="enter" animate="visible" exit="exit" transition={SETTINGS_SWAP}>
                        {label}
                    </motion.span>
                </AnimatePresence>
            </NdekoAnimatedSize>
        </NdekoButton>
    );
}
