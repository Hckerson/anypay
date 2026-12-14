"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { forwardRef, type MouseEvent, type ReactNode, useRef } from "react";
import { KarauiButton, type KarauiButtonProps } from "@/components/ui/karaui-button";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { KARAUI_SPRING_MOUSE } from "@/lib/ui/karaui";
import { cn } from "@/lib/utils/cn";

type KarauiMagneticProps = { children: ReactNode; strength?: number; className?: string };

export function KarauiMagnetic({ children, strength = 0.35, className }: KarauiMagneticProps) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = usePrefersReducedMotion();
    const canHover = useHoverCapable();
    const enabled = !reduce && canHover;
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, KARAUI_SPRING_MOUSE);
    const springY = useSpring(y, KARAUI_SPRING_MOUSE);

    const onMove = (event: MouseEvent<HTMLDivElement>) => {
        const element = ref.current;
        if (!element || !enabled) return;
        const rect = element.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * strength);
        y.set((event.clientY - rect.top - rect.height / 2) * strength);
    };

    const onLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} style={{ x: springX, y: springY }} className={cn("inline-block", className)}>
            {children}
        </motion.div>
    );
}

type KarauiMagneticButtonProps = KarauiButtonProps & { strength?: number; magneticClassName?: string };

export const KarauiMagneticButton = forwardRef<HTMLButtonElement, KarauiMagneticButtonProps>(function KarauiMagneticButton(
    { strength = 0.25, magneticClassName, children, ...rest },
    ref,
) {
    return (
        <KarauiMagnetic strength={strength} className={magneticClassName}>
            <KarauiButton ref={ref} {...rest}>
                {children}
            </KarauiButton>
        </KarauiMagnetic>
    );
});
