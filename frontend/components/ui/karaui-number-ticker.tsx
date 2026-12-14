"use client";

import { animate, motion, useInView } from "motion/react";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { MOTION_DURATION } from "@/lib/constants";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { KARAUI_EASE_OUT, KARAUI_FADE } from "@/lib/ui/karaui";
import { cn } from "@/lib/utils/cn";

export type KarauiNumberTickerProps = {
    value: number;
    pad?: number;
    duration?: number;
    stagger?: number;
    startOnView?: boolean;
    prefix?: string;
    suffix?: string;
    blur?: boolean;
    className?: string;
    digitClassName?: string;
    locale?: boolean;
    format?: (value: number) => string;
};

const DIGIT_HEIGHT_EM = 1.1;
const DIGITS = Array.from({ length: 10 }, (_, digit) => digit);
const DIGIT_PATTERN = /\d/;
const BLUR_CAP_S = 0.32;

type KarauiNumberTickerDigitProps = { digit: number; delay: number; duration: number; blur: boolean; className?: string };

function KarauiNumberTickerDigit({ digit, delay, duration, blur, className }: KarauiNumberTickerDigitProps) {
    const reduce = usePrefersReducedMotion();
    const columnRef = useRef<HTMLSpanElement>(null);
    const offset = `${digit * DIGIT_HEIGHT_EM}em`;
    const [entrance] = useState(() => ({ "--karaui-digit-from": offset, "--karaui-digit-duration": `${duration}s`, "--karaui-digit-delay": `${delay}s` }) as CSSProperties);

    useEffect(() => {
        if (reduce || !blur || !columnRef.current || !Number.isFinite(digit)) return;
        const node = columnRef.current;
        const controls = animate(node, { filter: ["blur(10px)", "blur(0px)"] }, { duration: Math.min(duration * 0.75, BLUR_CAP_S), delay, ease: KARAUI_EASE_OUT });
        return () => {
            controls.stop();
            node.style.filter = "blur(0px)";
        };
    }, [blur, delay, digit, duration, reduce]);

    return (
        <span className={cn("relative inline-block h-[1.1em] w-[1ch] overflow-hidden", className)}>
            <motion.span
                ref={columnRef}
                initial={false}
                animate={{ y: `-${offset}` }}
                transition={reduce ? KARAUI_FADE.instant : { duration, delay, ease: KARAUI_EASE_OUT }}
                style={entrance}
                className="karaui-digit-in absolute inset-x-0 top-0 flex flex-col items-center will-change-[transform,filter]"
            >
                {DIGITS.map((n) => (
                    <span key={n} className="flex h-[1.1em] items-center justify-center leading-none">
                        {n}
                    </span>
                ))}
            </motion.span>
        </span>
    );
}

export function KarauiNumberTicker({
    value,
    pad,
    duration = MOTION_DURATION.slower,
    stagger = 0.04,
    startOnView = true,
    prefix,
    suffix,
    blur = false,
    className,
    digitClassName,
    locale,
    format,
}: KarauiNumberTickerProps) {
    const containerRef = useRef<HTMLSpanElement>(null);
    const inView = useInView(containerRef, { once: true, amount: 0.6 });
    const armed = !startOnView || inView;

    const text = useMemo(() => {
        const rounded = Math.round(value);
        const formatted = format ? format(rounded) : locale ? rounded.toLocaleString("en-US") : rounded.toString();
        return pad ? formatted.padStart(pad, "0") : formatted;
    }, [value, pad, format, locale]);
    const glyphs = useMemo(() => {
        const chars = text.split("");
        return chars.map((char, index) => ({ char, id: `g-${chars.length - 1 - index}` }));
    }, [text]);
    const readableText = `${prefix ?? ""}${text}${suffix ?? ""}`;

    const [entered, setEntered] = useState(false);
    useEffect(() => {
        if (!armed || entered) return;
        const timer = window.setTimeout(() => setEntered(true), (duration + glyphs.length * stagger) * 1000);
        return () => window.clearTimeout(timer);
    }, [armed, entered, duration, stagger, glyphs.length]);

    return (
        <span ref={containerRef} className={cn("inline-flex items-center tabular-nums", className)}>
            <span className="sr-only">{readableText}</span>
            <span aria-hidden="true" className="inline-flex items-center">
                {prefix ? <span>{prefix}</span> : null}
                {glyphs.map(({ char, id }, index) =>
                    DIGIT_PATTERN.test(char) ? (
                        <KarauiNumberTickerDigit key={id} digit={armed ? Number(char) : 0} delay={entered ? 0 : index * stagger} duration={duration} blur={blur} className={digitClassName} />
                    ) : (
                        <span key={id} className="inline-block">
                            {char}
                        </span>
                    ),
                )}
                {suffix ? <span>{suffix}</span> : null}
            </span>
        </span>
    );
}
