"use client";

import { Wallet01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Address } from "@/components/common/address";
import { TokenLogo } from "@/components/common/token-logo";
import { WalletDialog } from "@/components/features/wallet/wallet-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { useWalletConnect } from "@/lib/hooks/use-wallet-connect";
import { WALLET_COPY, WALLET_TRIGGER } from "@/lib/wallet/constants";

export function WalletConnect() {
    const state = useWalletConnect();
    const connected =
        state.trigger === WALLET_TRIGGER.connected && state.address;

    return (
        <Dialog open={state.open} onOpenChange={state.onOpenChange}>
            <DialogTrigger
                render={
                    <Button
                        emphasis={connected ? "outline" : "strong"}
                        tone={connected ? "neutral" : "accent"}
                        size="lg"
                        loading={state.trigger === WALLET_TRIGGER.restoring}
                        className="w-full"
                        iconStart={
                            connected && state.walletName ? (
                                <TokenLogo
                                    src={state.walletIcon}
                                    symbol={state.walletName}
                                    size="sm"
                                    decorative
                                />
                            ) : (
                                <HugeiconsIcon
                                    aria-hidden
                                    icon={Wallet01Icon}
                                    strokeWidth={ICON_STROKE_WIDTH}
                                />
                            )
                        }
                    />
                }
            >
                {connected && state.address ? (
                    <>
                        {state.walletName ? (
                            <span className="sr-only">
                                {WALLET_COPY.walletLabel(state.walletName)}
                            </span>
                        ) : null}
                        <Address value={state.address} />
                    </>
                ) : state.trigger === WALLET_TRIGGER.restoring ? (
                    WALLET_COPY.reconnecting
                ) : (
                    WALLET_COPY.trigger
                )}
            </DialogTrigger>
            <WalletDialog state={state} />
        </Dialog>
    );
}
