"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { STATUS_TAG_MOTION } from "@/lib/ui/status-tag";

const { swap, leave, instant } = STATUS_TAG_MOTION;

type StatusTagLabelProps = {
    label: string;
    stateKey: string;
    firstLabel: string | undefined;
    reduced: boolean;
};

export function StatusTagLabel({ label, stateKey, firstLabel, reduced }: StatusTagLabelProps) {
    const sizer = useRef<HTMLSpanElement>(null);
    const [width, setWidth] = useState<number | null>(null);

    useLayoutEffect(() => {
        const node = sizer.current;
        if (!node) return;
        const measure = () => setWidth(node.offsetWidth + 1);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, [label]);

    return (
        <motion.span
            initial={false}
            animate={width === null ? undefined : { width }}
            transition={reduced ? instant : swap}
            className="relative inline-grid justify-items-start overflow-hidden"
        >
            <span ref={sizer} aria-hidden className="invisible absolute left-0 top-0 whitespace-nowrap">
                {label}
            </span>
            <span aria-hidden className="invisible col-start-1 row-start-1 w-0 whitespace-nowrap">
                {firstLabel}
            </span>
            <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                    key={stateKey}
                    aria-hidden
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.6em", filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
                    exit={
                        reduced
                            ? { opacity: 0, transition: instant }
                            : { opacity: 0, y: "-0.6em", filter: "blur(4px)", transition: leave }
                    }
                    transition={reduced ? instant : swap}
                    className="col-start-1 row-start-1 whitespace-nowrap"
                >
                    {label}
                </motion.span>
            </AnimatePresence>
        </motion.span>
    );
}
