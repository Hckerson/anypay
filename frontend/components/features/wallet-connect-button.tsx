"use client";

import { LoaderCircleIcon, RefreshCwIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { NdekoAnimatedSize } from "@/components/ui/ndeko-animated-size";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { connectLookOf, swapVariantsOf, WALLET_SWAP_TRANSITION } from "@/lib/ui/wallet-connect";
import { CONNECT_STATE, type ConnectState, WALLET_DIALOG_COPY } from "@/lib/wallet/connect-copy";

const GLYPHS = {
    connecting: <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className="animate-spin" />,
    connected: <HugeiconsIcon icon={Tick02Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />,
    failed: <HugeiconsIcon icon={RefreshCwIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />,
} as const;

type WalletConnectButtonProps = {
    name: string;
    state: ConnectState;
    errorId: string;
    onConnect: () => void;
};

export function WalletConnectButton({ name, state, errorId, onConnect }: WalletConnectButtonProps) {
    const shouldReduceMotion = usePrefersReducedMotion();
    const variants = swapVariantsOf(shouldReduceMotion);
    const label = WALLET_DIALOG_COPY.state[state];
    const isLocked = state === CONNECT_STATE.connecting || state === CONNECT_STATE.connected;
    const glyph = state === CONNECT_STATE.idle ? null : GLYPHS[state];

    return (
        <NdekoButton
            size="sm"
            disabled={isLocked}
            focusableWhenDisabled
            aria-label={WALLET_DIALOG_COPY.stateLabel(label, name)}
            aria-describedby={state === CONNECT_STATE.failed ? errorId : undefined}
            onClick={onConnect}
            className={connectLookOf(state)}
        >
            <NdekoAnimatedSize as="span" axis="width" contentClassName="relative flex items-center gap-1.5">
                <AnimatePresence mode="popLayout" initial={false}>
                    {glyph && (
                        <motion.span key={state} variants={variants} initial="enter" animate="visible" exit="exit" transition={WALLET_SWAP_TRANSITION} className="flex">
                            {glyph}
                        </motion.span>
                    )}
                </AnimatePresence>
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={label} variants={variants} initial="enter" animate="visible" exit="exit" transition={WALLET_SWAP_TRANSITION}>
                        {label}
                    </motion.span>
                </AnimatePresence>
            </NdekoAnimatedSize>
        </NdekoButton>
    );
}
