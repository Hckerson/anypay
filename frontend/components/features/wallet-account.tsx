"use client";

import { type ReactNode, useId } from "react";
import { WalletLogo } from "@/components/features/wallet-logo";
import { DialogDescription, DialogHeader, DialogPanel, DialogTitle } from "@/components/ui/dialog";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { WALLET_ADDRESS, WALLET_CARD, WALLET_CARD_ACTIONS, WALLET_CARD_SURFACE, WALLET_DIALOG_PANEL, WALLET_KEYCAP, WALLET_TITLE } from "@/lib/ui/wallet-connect";
import { cn } from "@/lib/utils/cn";
import { WALLET_DIALOG_COPY } from "@/lib/wallet/connect-copy";
import { WALLET_COPY } from "@/lib/wallet/constants";

type WalletAccountProps = {
    name: string;
    icon: string | null;
    address: string;
    onSwitch: () => void;
    onDisconnect: () => void;
    next?: { description: string; action: ReactNode; notice?: ReactNode };
};

export function WalletAccount({ name, icon, address, onSwitch, onDisconnect, next }: WalletAccountProps) {
    const titleId = useId();

    return (
        <>
            <DialogHeader>
                <DialogTitle className={WALLET_TITLE}>{WALLET_COPY.accountTitle}</DialogTitle>
                <DialogDescription>{next?.description ?? WALLET_COPY.connectedWith(name)}</DialogDescription>
            </DialogHeader>
            <DialogPanel className={WALLET_DIALOG_PANEL}>
                <article aria-labelledby={titleId} className={cn(WALLET_CARD_SURFACE, WALLET_CARD)}>
                    <div className="flex items-center gap-3">
                        <span className={WALLET_KEYCAP}>{icon ? <WalletLogo icon={icon} /> : null}</span>
                        <div className="min-w-0 flex-1">
                            <h3 id={titleId} className="truncate text-base font-medium">
                                {name}
                            </h3>
                            <p className="text-caption text-success">{WALLET_DIALOG_COPY.state.connected}</p>
                        </div>
                    </div>
                    <p className="mt-3 flex flex-col gap-1">
                        <span className="text-caption text-muted-foreground">{WALLET_DIALOG_COPY.addressLabel}</span>
                        <span className={WALLET_ADDRESS}>{address}</span>
                    </p>
                    {next?.notice}
                    <div className={WALLET_CARD_ACTIONS}>
                        {next?.action}
                        <NdekoButton variant="outline" size="sm" onClick={onSwitch}>
                            {WALLET_COPY.switchWallet}
                        </NdekoButton>
                        <NdekoButton variant="ghost" size="sm" onClick={onDisconnect}>
                            {WALLET_COPY.disconnect}
                        </NdekoButton>
                    </div>
                </article>
            </DialogPanel>
        </>
    );
}
