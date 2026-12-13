"use client";

import { AnimatePresence, type HTMLMotionProps, motion } from "motion/react";
import { forwardRef, type PointerEvent, type ReactNode, useCallback, useRef, useState } from "react";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import {
    KARAUI_BUTTON_BASE,
    KARAUI_BUTTON_SIZE,
    KARAUI_BUTTON_VARIANT,
    KARAUI_EASE_OUT,
    KARAUI_HOVER_SCALE,
    KARAUI_PRESS_SCALE,
    KARAUI_RIPPLE_S,
    KARAUI_SPRING_PRESS,
    KARAUI_TOUCH_TARGET,
    type KarauiButtonSize,
    type KarauiButtonVariant,
} from "@/lib/ui/karaui";
import { cn } from "@/lib/utils/cn";

export type KarauiButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
    variant?: KarauiButtonVariant;
    size?: KarauiButtonSize;
    pressScale?: number;
    ripple?: boolean;
    children?: ReactNode;
};

type KarauiButtonLinkProps = Omit<HTMLMotionProps<"a">, "children"> & {
    variant?: KarauiButtonVariant;
    size?: KarauiButtonSize;
    pressScale?: number;
    children?: ReactNode;
};

type Ripple = { id: number; x: number; y: number; size: number };

type KarauiButtonRipplesProps = { ripples: Ripple[]; onDone: (id: number) => void };

function KarauiButtonRipples({ ripples, onDone }: KarauiButtonRipplesProps) {
    return (
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <AnimatePresence>
                {ripples.map((ripple) => (
                    <motion.span
                        key={ripple.id}
                        className="absolute rounded-full bg-current"
                        style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size, x: "-50%", y: "-50%" }}
                        initial={{ scale: 0.05, opacity: 0.3 }}
                        animate={{ scale: 1, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: KARAUI_RIPPLE_S, ease: KARAUI_EASE_OUT }}
                        onAnimationComplete={() => onDone(ripple.id)}
                    />
                ))}
            </AnimatePresence>
        </span>
    );
}

export const KarauiButton = forwardRef<HTMLButtonElement, KarauiButtonProps>(function KarauiButton(
    { variant = "primary", size = "md", pressScale = KARAUI_PRESS_SCALE, ripple = false, className, children, onPointerDown, ...rest },
    ref,
) {
    const reduce = usePrefersReducedMotion();
    const canHover = useHoverCapable();
    const [ripples, setRipples] = useState<Ripple[]>([]);
    const nextId = useRef(0);

    const handlePointerDown = useCallback(
        (event: PointerEvent<HTMLButtonElement>) => {
            if (ripple && !reduce) {
                const rect = event.currentTarget.getBoundingClientRect();
                const id = nextId.current++;
                const ripplePoint = { id, x: event.clientX - rect.left, y: event.clientY - rect.top, size: Math.max(rect.width, rect.height) * 2 };
                setRipples((previous) => [...previous, ripplePoint]);
            }
            onPointerDown?.(event);
        },
        [ripple, reduce, onPointerDown],
    );

    return (
        <motion.button
            ref={ref}
            type="button"
            whileTap={reduce ? undefined : { scale: pressScale }}
            whileHover={reduce || !canHover ? undefined : { scale: KARAUI_HOVER_SCALE }}
            transition={KARAUI_SPRING_PRESS}
            onPointerDown={handlePointerDown}
            className={cn(
                KARAUI_BUTTON_BASE,
                ripple && "overflow-hidden pointer-coarse:overflow-visible",
                KARAUI_TOUCH_TARGET,
                KARAUI_BUTTON_VARIANT[variant],
                KARAUI_BUTTON_SIZE[size],
                className,
            )}
            {...rest}
        >
            {ripple && !reduce ? <KarauiButtonRipples ripples={ripples} onDone={(id) => setRipples((previous) => previous.filter((entry) => entry.id !== id))} /> : null}
            {children}
        </motion.button>
    );
});

export const KarauiButtonLink = forwardRef<HTMLAnchorElement, KarauiButtonLinkProps>(function KarauiButtonLink(
    { variant = "primary", size = "md", pressScale = KARAUI_PRESS_SCALE, className, children, ...rest },
    ref,
) {
    const reduce = usePrefersReducedMotion();
    const canHover = useHoverCapable();
    return (
        <motion.a
            ref={ref}
            whileTap={reduce ? undefined : { scale: pressScale }}
            whileHover={reduce || !canHover ? undefined : { scale: KARAUI_HOVER_SCALE }}
            transition={KARAUI_SPRING_PRESS}
            className={cn(KARAUI_BUTTON_BASE, KARAUI_TOUCH_TARGET, KARAUI_BUTTON_VARIANT[variant], KARAUI_BUTTON_SIZE[size], className)}
            {...rest}
        >
            {children}
        </motion.a>
    );
});
