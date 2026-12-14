"use client";

import { useState } from "react";
import { WalletGrid } from "@/components/features/wallet-grid";
import { WalletSearch } from "@/components/features/wallet-search";
import { DevlRoll } from "@/components/ui/devl-roll";
import { DialogDescription, DialogHeader, DialogPanel, DialogTitle } from "@/components/ui/dialog";
import { NdekoTabs, NdekoTabsList, NdekoTabsTab } from "@/components/ui/ndeko-tabs";
import type { WalletConnectState } from "@/lib/hooks/use-wallet-connect";
import {
    WALLET_CONTROLS,
    WALLET_COUNTER,
    WALLET_DIALOG_HEADER,
    WALLET_DIALOG_PANEL,
    WALLET_HEADING,
    WALLET_TITLE,
    WALLET_TAB_COUNT,
    WALLET_TABS_SCROLL,
} from "@/lib/ui/wallet-connect";
import { isWalletTab, matchesQuery, matchesTab, type WalletStatus } from "@/lib/wallet/connect";
import { WALLET_DIALOG_COPY, WALLET_TAB, WALLET_TABS, type WalletTab } from "@/lib/wallet/connect-copy";
import { WALLET_COPY, WALLET_TRIGGER } from "@/lib/wallet/constants";

type WalletChooseProps = { wallet: WalletConnectState };

export function WalletChoose({ wallet }: WalletChooseProps) {
    const [tab, setTab] = useState<WalletTab>(WALLET_TAB.all);
    const [query, setQuery] = useState("");
    const connectedName = wallet.trigger === WALLET_TRIGGER.connected ? wallet.walletName : null;
    const connectedCount = connectedName ? 1 : 0;
    const status: WalletStatus = { pending: wallet.pending, connectedName, errorFor: wallet.errorFor };
    const visible = wallet.options.filter((option) => matchesTab(option, tab, connectedName) && matchesQuery(option, query));
    const option = (name: string) => wallet.options.find((candidate) => candidate.name === name);

    return (
        <>
            <DialogHeader className={WALLET_DIALOG_HEADER}>
                <div className={WALLET_HEADING}>
                    <DialogTitle className={WALLET_TITLE}>{WALLET_COPY.title}</DialogTitle>
                    <DialogDescription className="text-pretty">{WALLET_COPY.description}</DialogDescription>
                </div>
                <p className={WALLET_COUNTER}>
                    <DevlRoll text={String(connectedCount)} className="font-medium text-foreground" /> {WALLET_DIALOG_COPY.connectedNoun(connectedCount)}
                </p>
            </DialogHeader>
            <DialogPanel className={WALLET_DIALOG_PANEL}>
                <div className={WALLET_CONTROLS}>
                    <div className={WALLET_TABS_SCROLL}>
                        <NdekoTabs value={tab} onValueChange={(value) => isWalletTab(value) && setTab(value)}>
                            <NdekoTabsList variant="segmented" aria-label={WALLET_DIALOG_COPY.tabsLabel}>
                                {WALLET_TABS.map(({ id, label }) => (
                                    <NdekoTabsTab key={id} value={id}>
                                        {label}
                                        {id === WALLET_TAB.connected && (
                                            <span className={WALLET_TAB_COUNT}>
                                                <DevlRoll text={String(connectedCount)} />
                                            </span>
                                        )}
                                    </NdekoTabsTab>
                                ))}
                            </NdekoTabsList>
                        </NdekoTabs>
                    </div>
                    <WalletSearch query={query} onQueryChange={setQuery} />
                </div>
                <WalletGrid
                    wallets={visible}
                    status={status}
                    tab={tab}
                    query={query}
                    onConnect={(name) => {
                        const picked = option(name);
                        if (picked) wallet.choose(picked.name);
                    }}
                    onDisconnect={wallet.disconnectWallet}
                    onClearSearch={() => setQuery("")}
                    onBrowseAll={() => setTab(WALLET_TAB.all)}
                />
            </DialogPanel>
        </>
    );
}
