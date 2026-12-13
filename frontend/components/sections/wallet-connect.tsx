"use client";

import { WalletAccount } from "@/components/features/wallet-account";
import { WalletNone } from "@/components/features/wallet-none";
import { WalletChoose } from "@/components/sections/wallet-choose";
import { Dialog, type DialogPrimitive, DialogPopup } from "@/components/ui/dialog";
import type { WalletConnectState } from "@/lib/hooks/use-wallet-connect";
import { WALLET_DIALOG } from "@/lib/ui/wallet-connect";
import { WALLET_VIEW } from "@/lib/wallet/constants";

type WalletConnectProps = {
    wallet: WalletConnectState;
    handle: DialogPrimitive.Handle<unknown>;
};

function viewOf(wallet: WalletConnectState) {
    if (wallet.view === WALLET_VIEW.account && wallet.walletName && wallet.address) {
        return <WalletAccount name={wallet.walletName} icon={wallet.walletIcon} address={wallet.address} onSwitch={wallet.switchWallet} onDisconnect={wallet.disconnectWallet} />;
    }
    if (wallet.view === WALLET_VIEW.none) return <WalletNone />;
    return <WalletChoose wallet={wallet} />;
}

export function WalletConnect({ wallet, handle }: WalletConnectProps) {
    const wide = wallet.view === WALLET_VIEW.choose;

    return (
        <Dialog handle={handle} open={wallet.open} onOpenChange={wallet.onOpenChange}>
            <DialogPopup showCloseButton className={wide ? WALLET_DIALOG : undefined}>
                {viewOf(wallet)}
            </DialogPopup>
        </Dialog>
    );
}
