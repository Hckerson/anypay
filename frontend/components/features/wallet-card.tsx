"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId } from "react";
import { WalletConnectButton } from "@/components/features/wallet-connect-button";
import { WalletLogo } from "@/components/features/wallet-logo";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import {
    heightPresenceOf,
    swapVariantsOf,
    WALLET_CARD,
    WALLET_CARD_ACTIONS,
    WALLET_CARD_DESCRIPTION,
    WALLET_CARD_ERROR,
    WALLET_CARD_SURFACE,
    WALLET_KEYCAP,
    WALLET_SWAP_TRANSITION,
} from "@/lib/ui/wallet-connect";
import { cn } from "@/lib/utils/cn";
import { categoryOf, type WalletChoice } from "@/lib/wallet/connect";
import { CONNECT_STATE, type ConnectState, WALLET_DIALOG_COPY } from "@/lib/wallet/connect-copy";
import { WALLET_COPY } from "@/lib/wallet/constants";

type WalletCardProps = {
    wallet: WalletChoice;
    state: ConnectState;
    error: string | null;
    onConnect: () => void;
    onDisconnect: () => void;
};

export function WalletCard({ wallet, state, error, onConnect, onDisconnect }: WalletCardProps) {
    const titleId = useId();
    const errorId = useId();
    const shouldReduceMotion = usePrefersReducedMotion();
    const isFailed = state === CONNECT_STATE.failed && error !== null;

    return (
        <article aria-labelledby={titleId} className={cn(WALLET_CARD_SURFACE, WALLET_CARD)}>
            <div className="flex items-center gap-3">
                <span className={WALLET_KEYCAP}>
                    <WalletLogo icon={wallet.icon} />
                </span>
                <div className="min-w-0 flex-1">
                    <h3 id={titleId} className="truncate text-base font-medium">
                        {wallet.name}
                    </h3>
                    <p className="text-caption text-muted-foreground">{categoryOf(wallet)}</p>
                </div>
            </div>
            <p className={WALLET_CARD_DESCRIPTION}>{WALLET_DIALOG_COPY.cardDescription(wallet.name)}</p>
            <AnimatePresence initial={false}>
                {isFailed && (
                    <motion.p key="error" id={errorId} {...heightPresenceOf(shouldReduceMotion)} className={WALLET_CARD_ERROR}>
                        <span className="block pt-2">{error}</span>
                    </motion.p>
                )}
            </AnimatePresence>
            <div className={WALLET_CARD_ACTIONS}>
                <WalletConnectButton name={wallet.name} state={state} errorId={errorId} onConnect={onConnect} />
                <AnimatePresence initial={false}>
                    {state === CONNECT_STATE.connected && (
                        <motion.span
                            key="disconnect"
                            variants={swapVariantsOf(shouldReduceMotion)}
                            initial="enter"
                            animate="visible"
                            exit="exit"
                            transition={WALLET_SWAP_TRANSITION}
                            className="flex"
                        >
                            <NdekoButton variant="ghost" size="sm" aria-label={WALLET_DIALOG_COPY.disconnectLabel(wallet.name)} onClick={onDisconnect}>
                                {WALLET_COPY.disconnect}
                            </NdekoButton>
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>
        </article>
    );
}
