"use client";

import { AnimatePresence, motion, type Transition, type Variants } from "motion/react";
import type { SlotPlan, WordRollDirection } from "@/lib/ui/ndeko-word-roll";

type NdekoWordRollSlotProps = {
    plan: SlotPlan;
    direction: WordRollDirection;
    variants: Variants;
    slide: Transition;
    initialSlotCount: number;
    layoutKey: string;
};

export function NdekoWordRollSlot({ plan, direction, variants, slide, initialSlotCount, layoutKey }: NdekoWordRollSlotProps) {
    const enterMotion = { direction, delay: plan.enterDelay };
    const exitMotion = { direction, delay: plan.exitDelay };

    return (
        <motion.span layout="position" layoutDependency={layoutKey} transition={slide} className="flex overflow-y-clip">
            <AnimatePresence mode="wait" initial={plan.index >= initialSlotCount} custom={exitMotion}>
                {plan.item && (
                    <motion.span key={plan.item.key} custom={enterMotion} variants={variants} initial="hidden" animate="shown" exit="gone" className="block whitespace-pre">
                        {plan.index === 0 ? null : " "}
                        {plan.item.node}
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.span>
    );
}
