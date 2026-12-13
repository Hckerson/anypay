"use client";

import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { WalletLogo } from "@/components/features/wallet-logo";
import { DialogTrigger, type DialogPrimitive } from "@/components/ui/dialog";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { shortAddress } from "@/lib/address";
import type { WalletConnectState } from "@/lib/hooks/use-wallet-connect";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { WALLET_COPY, WALLET_TRIGGER } from "@/lib/wallet/constants";

const TRIGGER_LOGO_SIZE = 16;

type WalletTriggerProps = {
    wallet: Pick<WalletConnectState, "trigger" | "walletName" | "walletIcon" | "address">;
    handle: DialogPrimitive.Handle<unknown>;
    className?: string;
};

export function WalletTrigger({ wallet, handle, className }: WalletTriggerProps) {
    if (wallet.trigger === WALLET_TRIGGER.connected && wallet.address) {
        return (
            <DialogTrigger handle={handle} className={className} render={<NdekoButton variant="outline" />}>
                {wallet.walletIcon ? <WalletLogo icon={wallet.walletIcon} size={TRIGGER_LOGO_SIZE} className="size-4" /> : null}
                {wallet.walletName ? <span className="sr-only">{`${WALLET_COPY.walletLabel(wallet.walletName)}, `}</span> : null}
                <span className="addr">{shortAddress(wallet.address)}</span>
            </DialogTrigger>
        );
    }

    if (wallet.trigger === WALLET_TRIGGER.restoring) {
        return (
            <NdekoButton variant="outline" disabled focusableWhenDisabled aria-busy="true" className={className}>
                <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className="animate-spin" />
                {WALLET_COPY.reconnecting}
            </NdekoButton>
        );
    }

    return (
        <DialogTrigger handle={handle} className={className} render={<NdekoButton />}>
            {WALLET_COPY.trigger}
        </DialogTrigger>
    );
}
