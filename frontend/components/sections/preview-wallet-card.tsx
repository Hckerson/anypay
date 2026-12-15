"use client";

import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { KarauiAccountSwitcher } from "@/components/features/karaui-account-switcher";
import { KarauiBalanceDelta } from "@/components/features/karaui-balance-delta";
import { KarauiSearchMorph } from "@/components/features/karaui-search-morph";
import { KarauiWalletActions } from "@/components/features/karaui-wallet-actions";
import { NotificationsBell } from "@/components/layout/notifications-bell";
import { KarauiStatefulText } from "@/components/ui/karaui-stateful-text";
import { shortAddress } from "@/lib/address";
import { PREVIEW_COPY, PREVIEW_SAMPLE_ADDRESS } from "@/lib/pay/picker-constants";
import { DASH_COPY, WALLET_COPY } from "@/lib/preview/copy";
import { fmtMoney } from "@/lib/preview/format";
import type { PreviewAction, WalletAccount } from "@/lib/types/preview";
import {
    KW_BALANCE,
    KW_BALANCE_LABEL,
    KW_BELL,
    KW_CARD,
    KW_DELTA_SLOT,
    KW_EYE,
    KW_HEAD,
    KW_HEAD_ICONS,
    KW_MASK_DOTS,
    KW_PING,
    KW_PING_DOT,
    KW_PING_RING,
    KW_SAMPLE,
    KW_SAMPLE_BTN,
} from "@/lib/ui/karaui-wallet";

type PreviewWalletCardProps = {
    address: string | null;
    total: number;
    dayPl: number | null;
    busy: boolean;
    guest: boolean;
    recent: readonly string[];
    onOpen: (address: string) => boolean;
    onAction: (action: PreviewAction) => void;
};

const MASKED = "*".repeat(7);

const toAccount = (address: string): WalletAccount => ({
    id: address,
    address,
    name: address === PREVIEW_SAMPLE_ADDRESS ? WALLET_COPY.sampleName : shortAddress(address),
});

export function PreviewWalletCard({ address, total, dayPl, busy, guest, recent, onOpen, onAction }: PreviewWalletCardProps) {
    const [hidden, setHidden] = useState(false);
    const [searching, setSearching] = useState(false);
    const active = address ? toAccount(address) : { id: "none", address: "", name: WALLET_COPY.empty };
    const accounts = [...new Set([...(address ? [address] : []), ...recent, PREVIEW_SAMPLE_ADDRESS])].map(toAccount);
    const shown = fmtMoney(total);
    const act = (action: PreviewAction) => (action === "preview" ? setSearching(true) : onAction(action));
    return (
        <div className={KW_CARD} aria-busy={busy}>
            <div className={KW_HEAD}>
                <KarauiAccountSwitcher accounts={accounts} active={active} onSelect={(account) => onOpen(account.address)} />
                <div className={KW_HEAD_ICONS}>
                    <KarauiSearchMorph open={searching} onOpenChange={setSearching} recent={recent} busy={busy} onSubmit={onOpen} />
                    <NotificationsBell
                        role="USER"
                        guest={guest}
                        triggerClassName={KW_BELL}
                        iconClassName="size-4"
                        unreadMark={
                            <span className={KW_PING} aria-hidden>
                                <span className={KW_PING_RING} />
                                <span className={KW_PING_DOT} />
                            </span>
                        }
                    />
                </div>
            </div>
            <div className="mt-8 flex flex-col items-center text-center">
                <div className="flex items-center gap-1.5">
                    <p className={KW_BALANCE_LABEL}>{WALLET_COPY.balance}</p>
                    <button
                        type="button"
                        onClick={() => setHidden((h) => !h)}
                        aria-label={hidden ? WALLET_COPY.showBalance : WALLET_COPY.hideBalance}
                        aria-pressed={hidden}
                        className={KW_EYE}
                    >
                        <HugeiconsIcon icon={hidden ? ViewOffSlashIcon : ViewIcon} strokeWidth={1.8} className="size-3.5" />
                    </button>
                </div>
                <span className={KW_BALANCE}>
                    <KarauiStatefulText value={hidden ? "hidden" : shown}>{hidden ? MASKED : shown}</KarauiStatefulText>
                </span>
                {hidden ? (
                    <div className={KW_DELTA_SLOT}>
                        <span className={KW_MASK_DOTS}>*****</span>
                    </div>
                ) : (
                    <KarauiBalanceDelta amount={dayPl} label={DASH_COPY.today} />
                )}
            </div>
            <div className="mt-8">
                <KarauiWalletActions onAction={act} disabled={new Set<PreviewAction>(address ? [] : ["copy", "payBill"])} />
            </div>
            {address ? null : (
                <div className={KW_SAMPLE}>
                    <button type="button" className={KW_SAMPLE_BTN} onClick={() => onOpen(PREVIEW_SAMPLE_ADDRESS)}>
                        {PREVIEW_COPY.sample}
                    </button>
                    <span className="font-mono">{shortAddress(PREVIEW_SAMPLE_ADDRESS)}</span>
                </div>
            )}
        </div>
    );
}
