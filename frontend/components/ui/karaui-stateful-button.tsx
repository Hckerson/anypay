"use client";

import { Cancel01Icon, Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { forwardRef, type ReactNode } from "react";
import { KarauiButton, type KarauiButtonProps } from "@/components/ui/karaui-button";
import { KarauiStatefulText } from "@/components/ui/karaui-stateful-text";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { KARAUI_FADE, KARAUI_ROLL_BLUR, KARAUI_SPRING_SWAP, type KarauiButtonState } from "@/lib/ui/karaui";


export type KarauiStatefulButtonProps = Omit<KarauiButtonProps, "children"> & {
    state?: KarauiButtonState;
    children: ReactNode;
    loadingText?: ReactNode;
    successText?: ReactNode;
    errorText?: ReactNode;
    icon?: ReactNode;
};

const ICON_VARIANTS: Variants = {
    initial: { opacity: 0, width: 0, scale: 0.7, filter: KARAUI_ROLL_BLUR },
    animate: { opacity: 1, width: "1.5rem", scale: 1, filter: "blur(0px)", transition: KARAUI_SPRING_SWAP },
    exit: { opacity: 0, width: 0, scale: 0.7, filter: KARAUI_ROLL_BLUR, transition: KARAUI_FADE.leave },
};

const STATE_ICON = "size-4";

function KarauiStatefulButtonIcon({ keyId, children }: { keyId: string; children: ReactNode }) {
    const reduce = usePrefersReducedMotion();
    return (
        <motion.span
            key={keyId}
            variants={ICON_VARIANTS}
            initial={reduce ? { opacity: 0 } : "initial"}
            animate={reduce ? { opacity: 1 } : "animate"}
            exit={reduce ? { opacity: 0 } : "exit"}
            transition={reduce ? KARAUI_FADE.fast : undefined}
            className="inline-grid shrink-0 place-items-center overflow-hidden"
        >
            {children}
        </motion.span>
    );
}

const stateTextOf = (state: KarauiButtonState, texts: Record<KarauiButtonState, ReactNode>) => texts[state];

export const KarauiStatefulButton = forwardRef<HTMLButtonElement, KarauiStatefulButtonProps>(function KarauiStatefulButton(
    { state = "idle", children, loadingText = "Loading", successText = "Done", errorText = "Try again", icon, disabled, ...rest },
    ref,
) {
    const isBusy = state === "loading";
    const stateText = stateTextOf(state, { idle: children, loading: loadingText, success: successText, error: errorText });
    const textKey = typeof stateText === "string" ? `${state}-${stateText}` : state;

    return (
        <KarauiButton ref={ref} disabled={disabled || isBusy} aria-busy={isBusy} whileHover={undefined} {...rest}>
            <span aria-live="polite" className="relative inline-flex items-center justify-center overflow-hidden">
                <AnimatePresence initial={false}>
                    {state === "loading" ? (
                        <KarauiStatefulButtonIcon keyId="loading-icon">
                            <HugeiconsIcon icon={Loading03Icon} className={`${STATE_ICON} animate-spin`} aria-hidden />
                        </KarauiStatefulButtonIcon>
                    ) : null}
                    {state === "success" ? (
                        <KarauiStatefulButtonIcon keyId="success-icon">
                            <HugeiconsIcon icon={Tick02Icon} className={STATE_ICON} aria-hidden />
                        </KarauiStatefulButtonIcon>
                    ) : null}
                    {state === "error" ? (
                        <KarauiStatefulButtonIcon keyId="error-icon">
                            <HugeiconsIcon icon={Cancel01Icon} className={STATE_ICON} aria-hidden />
                        </KarauiStatefulButtonIcon>
                    ) : null}
                </AnimatePresence>
                <KarauiStatefulText value={textKey}>{stateText}</KarauiStatefulText>
                <AnimatePresence initial={false}>{state === "idle" && icon ? <KarauiStatefulButtonIcon keyId="idle-icon">{icon}</KarauiStatefulButtonIcon> : null}</AnimatePresence>
            </span>
        </KarauiButton>
    );
});
