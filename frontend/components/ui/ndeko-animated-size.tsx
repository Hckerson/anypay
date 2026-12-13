"use client";

import { motion, type Transition } from "motion/react";
import { type HTMLAttributes, useLayoutEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { NDEKO_INSTANT, NDEKO_SPRING } from "@/lib/ui/ndeko";
import type { SizeAxis } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

type MeasuredSize = { width: number; height: number };

function useMeasuredSize(target: HTMLElement | null) {
    const [size, setSize] = useState<MeasuredSize | null>(null);
    useLayoutEffect(() => {
        if (!target) return;
        const observer = new ResizeObserver(([entry]) => {
            const box = entry.borderBoxSize[0];
            setSize({ width: box.inlineSize, height: box.blockSize });
        });
        observer.observe(target);
        return () => observer.disconnect();
    }, [target]);
    return size;
}

function targetOf(axis: SizeAxis, size: MeasuredSize | null) {
    if (!size) return { height: "auto", width: "auto" };
    if (axis === "height") return { height: size.height };
    if (axis === "width") return { width: size.width };
    return { height: size.height, width: size.width };
}

function transitionOf(shouldReduceMotion: boolean | null): Transition {
    return shouldReduceMotion ? NDEKO_INSTANT : NDEKO_SPRING;
}

type AnimatedSizeProps = HTMLAttributes<HTMLElement> & {
    axis?: SizeAxis;
    as?: "div" | "span";
    contentClassName?: string;
};

export function NdekoAnimatedSize({ axis = "height", as = "div", className, contentClassName, children, ...props }: AnimatedSizeProps) {
    const [content, setContent] = useState<HTMLElement | null>(null);
    const size = useMeasuredSize(content);
    const shouldReduceMotion = usePrefersReducedMotion();
    const outerClassName = cn("-m-1 overflow-hidden", className);
    const innerClassName = cn("p-1", axis !== "height" && "w-max", contentClassName);

    if (as === "span") {
        return (
            <motion.span data-slot="animated-size" initial={false} animate={targetOf(axis, size)} transition={transitionOf(shouldReduceMotion)} className={cn("inline-block align-middle", outerClassName)}>
                <span ref={setContent} className={cn("block", innerClassName)} {...props}>
                    {children}
                </span>
            </motion.span>
        );
    }
    return (
        <motion.div data-slot="animated-size" initial={false} animate={targetOf(axis, size)} transition={transitionOf(shouldReduceMotion)} className={outerClassName}>
            <div ref={setContent} className={innerClassName} {...props}>
                {children}
            </div>
        </motion.div>
    );
}
