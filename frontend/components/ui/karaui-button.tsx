"use client";

import { AnimatePresence, type HTMLMotionProps, motion } from "motion/react";
import { forwardRef, type PointerEvent, type ReactNode, useCallback, useRef, useState } from "react";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { Button } from "@/components/ui/button";
import {
    KARAUI_BUTTON_SIZE,
    KARAUI_BUTTON_VARIANT,
    KARAUI_EASE_OUT,
    KARAUI_HOVER_SCALE,
    KARAUI_PRESS_SCALE,
    KARAUI_RIPPLE_S,
    KARAUI_SPRING_PRESS,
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

const KARAUI_OWN_PRESS = "[--scales-press:1]";

export const KarauiButton = forwardRef<HTMLButtonElement, KarauiButtonProps>(function KarauiButton(
    { variant = "primary", size = "md", pressScale = KARAUI_PRESS_SCALE, ripple = false, className, children, onPointerDown, disabled, ...rest },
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
        <Button
            variant={KARAUI_BUTTON_VARIANT[variant]}
            size={KARAUI_BUTTON_SIZE[size]}
            ripple={false}
            disabled={disabled}
            className={cn(KARAUI_OWN_PRESS, ripple && "overflow-hidden pointer-coarse:overflow-visible", className)}
            underlay={
                ripple && !reduce ? <KarauiButtonRipples ripples={ripples} onDone={(id) => setRipples((previous) => previous.filter((entry) => entry.id !== id))} /> : null
            }
            render={
                <motion.button
                    ref={ref}
                    type="button"
                    disabled={disabled}
                    whileTap={reduce ? undefined : { scale: pressScale }}
                    whileHover={reduce || !canHover ? undefined : { scale: KARAUI_HOVER_SCALE }}
                    transition={KARAUI_SPRING_PRESS}
                    onPointerDown={handlePointerDown}
                    {...rest}
                />
            }
        >
            {children}
        </Button>
    );
});

export const KarauiButtonLink = forwardRef<HTMLAnchorElement, KarauiButtonLinkProps>(function KarauiButtonLink(
    { variant = "primary", size = "md", pressScale = KARAUI_PRESS_SCALE, className, children, ...rest },
    ref,
) {
    const reduce = usePrefersReducedMotion();
    const canHover = useHoverCapable();
    return (
        <Button
            variant={KARAUI_BUTTON_VARIANT[variant]}
            size={KARAUI_BUTTON_SIZE[size]}
            ripple={false}
            className={cn(KARAUI_OWN_PRESS, className)}
            render={
                <motion.a
                    ref={ref}
                    whileTap={reduce ? undefined : { scale: pressScale }}
                    whileHover={reduce || !canHover ? undefined : { scale: KARAUI_HOVER_SCALE }}
                    transition={KARAUI_SPRING_PRESS}
                    {...rest}
                />
            }
        >
            {children}
        </Button>
    );
});
