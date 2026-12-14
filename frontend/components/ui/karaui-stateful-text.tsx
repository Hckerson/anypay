"use client";

import { AnimatePresence, motion, type Variants } from "motion/react";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { KARAUI_CASCADE_STAGGER, KARAUI_EASE_OUT, KARAUI_FADE, KARAUI_ROLL_BLUR, KARAUI_SPRING_SWAP } from "@/lib/ui/karaui";

const CASCADE_LETTER: Variants = {
    initial: { opacity: 0, y: "105%", filter: KARAUI_ROLL_BLUR },
    animate: (delay: number = 0) => ({ opacity: 1, y: "0%", filter: "blur(0px)", transition: { ...KARAUI_SPRING_SWAP, delay } }),
    exit: (delay: number = 0) => ({
        opacity: 0,
        y: "-105%",
        filter: KARAUI_ROLL_BLUR,
        transition: { ...KARAUI_FADE.leave, ease: KARAUI_EASE_OUT, delay: delay * 0.5 },
    }),
};

type KarauiStatefulTextProps = { value: string; children: ReactNode };

export function KarauiStatefulText({ value, children }: KarauiStatefulTextProps) {
    const reduce = usePrefersReducedMotion();
    const measureRef = useRef<HTMLSpanElement>(null);
    const [width, setWidth] = useState<number>();
    const label = typeof children === "string" ? children : null;
    const cascade = label !== null && !reduce;

    useLayoutEffect(() => {
        const nextWidth = measureRef.current?.offsetWidth;
        if (!nextWidth) return;
        setWidth((current) => (current === nextWidth ? current : nextWidth));
    }, [value, cascade]);

    const letters = label?.split("") ?? [];

    return (
        <motion.span
            initial={false}
            animate={{ width }}
            transition={reduce ? KARAUI_FADE.instant : KARAUI_SPRING_SWAP}
            className="relative inline-block overflow-hidden whitespace-nowrap align-bottom"
        >
            <span ref={measureRef} aria-hidden className="invisible inline-block whitespace-nowrap">
                {cascade
                    ? letters.map((char, index) => (
                          <span key={index} className="inline-block whitespace-pre">
                              {char}
                          </span>
                      ))
                    : children}
            </span>
            {cascade ? (
                <>
                    <span className="sr-only">{label}</span>
                    <AnimatePresence initial={false}>
                        <motion.span
                            key={`cascade-${value}`}
                            aria-hidden
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="absolute start-0 top-0 inline-block whitespace-pre"
                        >
                            {letters.map((char, index) => (
                                <motion.span
                                    key={index}
                                    custom={index * KARAUI_CASCADE_STAGGER}
                                    variants={CASCADE_LETTER}
                                    className="inline-block whitespace-pre will-change-[opacity,filter,transform]"
                                >
                                    {char}
                                </motion.span>
                            ))}
                        </motion.span>
                    </AnimatePresence>
                </>
            ) : (
                <AnimatePresence initial={false}>
                    <motion.span
                        key={`text-${value}`}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: KARAUI_ROLL_BLUR }}
                        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14, filter: KARAUI_ROLL_BLUR }}
                        transition={reduce ? KARAUI_FADE.fast : KARAUI_SPRING_SWAP}
                        className="absolute start-0 top-0 inline-block will-change-[opacity,filter,transform]"
                    >
                        {children}
                    </motion.span>
                </AnimatePresence>
            )}
        </motion.span>
    );
}
