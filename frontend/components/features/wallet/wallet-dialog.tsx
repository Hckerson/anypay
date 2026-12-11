"use client";

import { WalletAccount } from "@/components/features/wallet/wallet-account";
import { WalletGet } from "@/components/features/wallet/wallet-get";
import { WalletRow } from "@/components/features/wallet/wallet-row";
import {
    DialogDescription,
    DialogHeader,
    DialogPanel,
    DialogPopup,
    DialogTitle,
} from "@/components/ui/dialog";
import type { WalletConnectState } from "@/lib/hooks/use-wallet-connect";
import { WALLET_COPY, WALLET_VIEW } from "@/lib/wallet/constants";

type WalletDialogProps = { state: WalletConnectState };

export function WalletDialog({ state }: WalletDialogProps) {
    if (state.view === WALLET_VIEW.account && state.address) {
        return (
            <DialogPopup>
                <WalletAccount
                    address={state.address}
                    walletName={state.walletName}
                    onSwitch={state.switchWallet}
                    onDisconnect={state.disconnectWallet}
                />
            </DialogPopup>
        );
    }

    if (state.view === WALLET_VIEW.none) {
        return (
            <DialogPopup>
                <WalletGet />
            </DialogPopup>
        );
    }

    return (
        <DialogPopup>
            <DialogHeader>
                <DialogTitle>{WALLET_COPY.title}</DialogTitle>
                <DialogDescription>{WALLET_COPY.description}</DialogDescription>
            </DialogHeader>
            <DialogPanel>
                <ul className="flex flex-col gap-sm">
                    {state.options.map((option) => (
                        <WalletRow
                            key={option.name}
                            option={option}
                            busy={state.pending === option.name}
                            blocked={
                                state.pending !== null &&
                                state.pending !== option.name
                            }
                            error={state.errorFor(option.name)}
                            onSelect={state.choose}
                        />
                    ))}
                </ul>
            </DialogPanel>
        </DialogPopup>
    );
}
