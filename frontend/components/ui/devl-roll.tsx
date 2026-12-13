"use client";

import { animate, type MotionValue, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { DEVL_ROLL, DEVL_ROLL_DIGITS, DEVL_ROLL_SPRING, faceOffset, rollGlyphs, rollStep } from "@/lib/ui/devl-roll";
import { cn } from "@/lib/utils/cn";

function DevlRollFace({ n, turn }: { n: number; turn: MotionValue<number> }) {
    const y = useTransform(turn, (t) => faceOffset(n, t));
    return (
        <motion.span className={DEVL_ROLL.face} style={{ y }}>
            {n}
        </motion.span>
    );
}

function DevlRollWheel({ digit, instant, delay }: { digit: number; instant: boolean; delay: number }) {
    const reduce = usePrefersReducedMotion();
    const turn = useMotionValue(digit);
    const target = useRef(digit);
    useEffect(() => {
        const step = rollStep(digit, target.current);
        target.current += step;
        if (reduce || instant) turn.jump(target.current);
        else if (step !== 0 || (!turn.isAnimating() && turn.get() !== target.current))
            animate(turn, target.current, { ...DEVL_ROLL_SPRING, delay });
    }, [digit, instant, delay, reduce, turn]);
    useEffect(() => () => turn.stop(), [turn]);
    return (
        <span className={DEVL_ROLL.wheel}>
            <span className={DEVL_ROLL.spacer}>0</span>
            {DEVL_ROLL_DIGITS.map((n) => (
                <DevlRollFace key={n} n={n} turn={turn} />
            ))}
        </span>
    );
}

type DevlRollProps = { text: string; className?: string; instant?: boolean; delay?: number };

export function DevlRoll({ text, className, instant = false, delay = 0 }: DevlRollProps) {
    return (
        <span className={cn(DEVL_ROLL.root, className)}>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true" className={DEVL_ROLL.glyphs}>
                {rollGlyphs(text).map((g) =>
                    g.isDigit ? (
                        <DevlRollWheel delay={delay} digit={Number(g.char)} instant={instant} key={g.key} />
                    ) : (
                        <span className={DEVL_ROLL.symbol} key={g.key}>
                            {g.char === " " ? "\u00a0" : g.char}
                        </span>
                    ),
                )}
            </span>
        </span>
    );
}
