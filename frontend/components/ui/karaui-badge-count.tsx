"use client";

import { AnimatePresence, motion, useAnimate, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { MOTION_DURATION } from "@/lib/constants";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { KARAUI_EASE_OUT, KARAUI_FADE, KARAUI_SPRING_PANEL, KARAUI_SPRING_SWAP } from "@/lib/ui/karaui";
import { KARAUI_COUNT_MAX, KARAUI_COUNT_SIZE, type KarauiBadgeSize, type KarauiBadgeTone, type KarauiBadgeVariant, karauiBadgeVariant } from "@/lib/ui/karaui-badge";
import { cn } from "@/lib/utils/cn";

type Direction = 1 | -1;

const ROLL: Variants = {
    enter: (direction: Direction) => ({ y: direction > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { y: "0%", opacity: 1 },
    exit: (direction: Direction) => ({ y: direction > 0 ? "-100%" : "100%", opacity: 0, transition: KARAUI_FADE.leave }),
};

const FADE: Variants = {
    enter: { opacity: 0 },
    center: { opacity: 1 },
    exit: { opacity: 0, transition: KARAUI_FADE.fast },
};

type KarauiBadgeCountRollingProps = { text: string; direction: Direction; reduce: boolean };

function KarauiBadgeCountRolling({ text, direction, reduce }: KarauiBadgeCountRollingProps) {
    const chars = text.split("");
    const glyphs = chars.map((char, index) => ({ char, place: chars.length - 1 - index }));
    return (
        <span aria-hidden="true" className="inline-flex">
            {glyphs.map(({ char, place }) => (
                <span key={place} className="relative inline-flex h-[1.2em] items-center justify-center overflow-hidden">
                    <span className="invisible">{char}</span>
                    <AnimatePresence initial={false} custom={direction}>
                        <motion.span
                            key={char}
                            custom={direction}
                            variants={reduce ? FADE : ROLL}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={reduce ? KARAUI_FADE.fast : KARAUI_SPRING_SWAP}
                            className="absolute inset-0 flex items-center justify-center"
                        >
                            {char}
                        </motion.span>
                    </AnimatePresence>
                </span>
            ))}
        </span>
    );
}

type KarauiBadgeCountProps = {
    count: number;
    max?: number;
    showZero?: boolean;
    countLabel?: (count: number) => string;
    variant?: KarauiBadgeVariant;
    tone?: KarauiBadgeTone;
    size?: KarauiBadgeSize;
    className?: string;
};

export function KarauiBadgeCount({ count, max = KARAUI_COUNT_MAX, showZero = false, countLabel, variant = "destructive", tone = "solid", size = "md", className }: KarauiBadgeCountProps) {
    const reduce = usePrefersReducedMotion();
    const [scope, animate] = useAnimate<HTMLSpanElement>();
    const value = Math.max(0, Math.round(count));
    const visible = value > 0 || showZero;
    const text = value > max ? `${max}+` : String(value);
    const [seen, setSeen] = useState(value);
    const [direction, setDirection] = useState<Direction>(1);
    if (value !== seen) {
        setSeen(value);
        setDirection(value > seen ? 1 : -1);
    }

    const previous = useRef(value);
    useEffect(() => {
        const prior = previous.current;
        previous.current = value;
        if (value > prior && prior > 0 && !reduce && scope.current) animate(scope.current, { scale: [1, 1.18, 1] }, { duration: MOTION_DURATION.slow, ease: KARAUI_EASE_OUT });
    }, [value, reduce, animate, scope]);

    return (
        <AnimatePresence initial={false}>
            {visible ? (
                <motion.span
                    key="count"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduce ? { opacity: 0, transition: KARAUI_FADE.fast } : { opacity: 0, scale: 0.4, transition: KARAUI_FADE.leave }}
                    transition={reduce ? KARAUI_FADE.fast : KARAUI_SPRING_PANEL}
                    className={cn("inline-flex shrink-0", className)}
                >
                    <span
                        ref={scope}
                        data-badge-count=""
                        className={cn("inline-flex items-center justify-center rounded-full border font-semibold leading-none tabular-nums", KARAUI_COUNT_SIZE[size], karauiBadgeVariant(variant, tone))}
                    >
                        <span className="sr-only">{countLabel ? countLabel(value) : text}</span>
                        <KarauiBadgeCountRolling text={text} direction={direction} reduce={reduce} />
                    </span>
                </motion.span>
            ) : null}
        </AnimatePresence>
    );
}
