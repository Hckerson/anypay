"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, PresenceContext } from "motion/react";
import { type KeyboardEvent, type ReactNode, useContext, useRef, useState } from "react";
import { KarauiBadgeCount } from "@/components/ui/karaui-badge-count";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { KARAUI_EASE_OUT, KARAUI_FADE, KARAUI_PULSE_S, KARAUI_SPRING_LAYOUT, KARAUI_SPRING_PANEL } from "@/lib/ui/karaui";
import {
    KARAUI_BADGE_REMOVE,
    KARAUI_BADGE_ROOT,
    KARAUI_BADGE_SIZE,
    type KarauiBadgeSize,
    type KarauiBadgeTone,
    type KarauiBadgeVariant,
    karauiBadgeVariant,
    neighbourRemoveButton,
} from "@/lib/ui/karaui-badge";
import { cn } from "@/lib/utils/cn";

export type KarauiBadgeProps = {
    children?: ReactNode;
    variant?: KarauiBadgeVariant;
    tone?: KarauiBadgeTone;
    size?: KarauiBadgeSize;
    dot?: boolean | "pulse";
    icon?: ReactNode;
    onRemove?: () => void;
    removeLabel?: string;
    count?: number;
    max?: number;
    showZero?: boolean;
    countLabel?: (count: number) => string;
    className?: string;
};

function KarauiBadgeDot({ pulse }: { pulse: boolean }) {
    return (
        <span aria-hidden="true" className="relative inline-flex size-1.5 shrink-0">
            {pulse ? (
                <motion.span
                    className="absolute inset-0 rounded-full bg-current"
                    initial={{ scale: 1, opacity: 0.55 }}
                    animate={{ scale: 2.6, opacity: 0 }}
                    transition={{ duration: KARAUI_PULSE_S, ease: KARAUI_EASE_OUT, repeat: Number.POSITIVE_INFINITY }}
                />
            ) : null}
            <span className="relative size-1.5 rounded-full bg-current" />
        </span>
    );
}

function KarauiBadgeLabel({ children, variant = "default", tone = "soft", size = "md", dot = false, icon, onRemove, removeLabel, className }: KarauiBadgeProps) {
    const reduce = usePrefersReducedMotion();
    const inPresence = useContext(PresenceContext) !== null;
    const rootRef = useRef<HTMLSpanElement>(null);
    const [leaving, setLeaving] = useState(false);
    const refocus = useRef<HTMLElement | null>(null);
    const removable = Boolean(onRemove);
    const hidden = reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8 };
    const text = typeof children === "string" ? children : undefined;

    const startRemove = (fromKeyboardFocus: boolean) => {
        if (leaving) return;
        if (fromKeyboardFocus) refocus.current = neighbourRemoveButton(rootRef.current);
        setLeaving(true);
    };

    const finishRemove = () => {
        if (!leaving) return;
        const target = refocus.current;
        refocus.current = null;
        onRemove?.();
        if (target) requestAnimationFrame(() => target.focus({ preventScroll: true }));
    };

    const onRemoveKey = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key !== "Backspace" && event.key !== "Delete") return;
        event.preventDefault();
        startRemove(true);
    };

    return (
        <motion.span
            ref={rootRef}
            data-badge=""
            layout={removable && !reduce ? "position" : false}
            initial={inPresence ? hidden : false}
            animate={leaving ? { ...hidden, pointerEvents: "none" } : { opacity: 1, scale: 1, pointerEvents: "auto" }}
            exit={{ ...hidden, pointerEvents: "none", transition: leaving ? KARAUI_FADE.instant : KARAUI_FADE.leave }}
            transition={leaving ? KARAUI_FADE.leave : reduce ? KARAUI_FADE.fast : { ...KARAUI_SPRING_PANEL, layout: KARAUI_SPRING_LAYOUT }}
            onAnimationComplete={finishRemove}
            className={cn(KARAUI_BADGE_ROOT, KARAUI_BADGE_SIZE[size], karauiBadgeVariant(variant, tone), removable && (size === "sm" ? "pe-0.5" : "pe-1"), className)}
        >
            {dot ? (
                <KarauiBadgeDot pulse={dot === "pulse" && !reduce} />
            ) : icon ? (
                <span aria-hidden="true" className="inline-flex shrink-0">
                    {icon}
                </span>
            ) : null}
            <span className="min-w-0 truncate">{children}</span>
            {removable ? (
                <button
                    type="button"
                    data-badge-remove=""
                    aria-label={removeLabel ?? (text ? `Remove ${text}` : "Remove")}
                    onClick={(event) => startRemove(event.detail === 0)}
                    onKeyDown={onRemoveKey}
                    className={cn(KARAUI_BADGE_REMOVE, size === "sm" ? "size-4" : "size-4.5")}
                >
                    <HugeiconsIcon icon={Cancel01Icon} aria-hidden strokeWidth={2.4} className="size-3!" />
                </button>
            ) : null}
        </motion.span>
    );
}

export function KarauiBadge(props: KarauiBadgeProps) {
    if (props.count !== undefined) return <KarauiBadgeCount {...props} count={props.count} />;
    return <KarauiBadgeLabel {...props} />;
}
