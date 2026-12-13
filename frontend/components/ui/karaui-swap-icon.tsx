"use client";

import { AnimatePresence, motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { KARAUI_EASE_OUT, KARAUI_FADE, KARAUI_SPRING_SWAP } from "@/lib/ui/karaui";
import { cn } from "@/lib/utils/cn";

const ROLL: Variants = {
    initial: { opacity: 0, y: 12, filter: "blur(3px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: KARAUI_SPRING_SWAP },
    exit: { opacity: 0, y: -12, filter: "blur(3px)", transition: { ...KARAUI_FADE.leave, ease: KARAUI_EASE_OUT } },
};

type KarauiSwapIconProps = { value: string; children: ReactNode; className?: string };

export function KarauiSwapIcon({ value, children, className }: KarauiSwapIconProps) {
    const reduce = usePrefersReducedMotion();
    return (
        <span className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden", className)}>
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                    key={value}
                    aria-hidden
                    variants={ROLL}
                    initial={reduce ? false : "initial"}
                    animate={reduce ? { opacity: 1, filter: "blur(0px)", y: 0 } : "animate"}
                    exit={reduce ? undefined : "exit"}
                    className="col-start-1 row-start-1 inline-flex items-center justify-center"
                >
                    {children}
                </motion.span>
            </AnimatePresence>
        </span>
    );
}
