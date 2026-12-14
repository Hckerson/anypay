"use client";

import { AnimatePresence, motion } from "motion/react";
import { WalletCard } from "@/components/features/wallet-card";
import { WalletConnectEmpty } from "@/components/features/wallet-connect-empty";
import { NdekoAnimatedSize } from "@/components/ui/ndeko-animated-size";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { WALLET_CARD_EXIT, WALLET_CARD_LAYOUT, WALLET_CARD_TRANSITION, WALLET_GRID } from "@/lib/ui/wallet-connect";
import { connectStateOf, errorMessageOf, type WalletChoice, type WalletStatus } from "@/lib/wallet/connect";
import type { WalletTab } from "@/lib/wallet/connect-copy";

type WalletGridProps = {
    wallets: WalletChoice[];
    status: WalletStatus;
    tab: WalletTab;
    query: string;
    onConnect: (name: string) => void;
    onDisconnect: () => void;
    onClearSearch: () => void;
    onBrowseAll: () => void;
};

export function WalletGrid({ wallets, status, tab, query, onConnect, onDisconnect, onClearSearch, onBrowseAll }: WalletGridProps) {
    const allowsLayout = !usePrefersReducedMotion();

    return (
        <NdekoAnimatedSize>
            <ul className={WALLET_GRID}>
                <AnimatePresence mode="popLayout" initial={false}>
                    {wallets.map((wallet) => {
                        const error = status.errorFor(wallet.name);
                        return (
                            <motion.li
                                key={wallet.name}
                                layout={allowsLayout && "position"}
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1, transition: WALLET_CARD_TRANSITION }}
                                exit={{ opacity: 0, scale: 0.98, transition: WALLET_CARD_EXIT }}
                                transition={{ layout: WALLET_CARD_LAYOUT }}
                            >
                                <WalletCard
                                    wallet={wallet}
                                    state={connectStateOf(wallet.name, status)}
                                    error={error ? errorMessageOf(error, wallet.name) : null}
                                    onConnect={() => onConnect(wallet.name)}
                                    onDisconnect={onDisconnect}
                                />
                            </motion.li>
                        );
                    })}
                </AnimatePresence>
            </ul>
            <AnimatePresence initial={false}>
                {wallets.length === 0 && (
                    <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: WALLET_CARD_TRANSITION }} exit={{ opacity: 0, transition: WALLET_CARD_EXIT }}>
                        <WalletConnectEmpty tab={tab} query={query} onClearSearch={onClearSearch} onBrowseAll={onBrowseAll} />
                    </motion.div>
                )}
            </AnimatePresence>
        </NdekoAnimatedSize>
    );
}
