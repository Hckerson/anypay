"use client";

import { ArrowLeftRightIcon, Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Address } from "@/components/common/address";
import { Button } from "@/components/ui/button";
import {
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogPanel,
    DialogTitle,
} from "@/components/ui/dialog";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { WALLET_COPY } from "@/lib/wallet/constants";

type WalletAccountProps = {
    address: string;
    walletName: string | null;
    onSwitch: () => void;
    onDisconnect: () => void;
};

export function WalletAccount({
    address,
    walletName,
    onSwitch,
    onDisconnect,
}: WalletAccountProps) {
    return (
        <>
            <DialogHeader>
                <DialogTitle>{WALLET_COPY.accountTitle}</DialogTitle>
                {walletName ? (
                    <DialogDescription>
                        {WALLET_COPY.connectedWith(walletName)}
                    </DialogDescription>
                ) : null}
            </DialogHeader>
            <DialogPanel>
                <Address value={address} copy className="text-base" />
            </DialogPanel>
            <DialogFooter>
                <Button
                    emphasis="quiet"
                    tone="danger"
                    onClick={onDisconnect}
                    iconStart={
                        <HugeiconsIcon
                            aria-hidden
                            icon={Logout01Icon}
                            strokeWidth={ICON_STROKE_WIDTH}
                        />
                    }
                >
                    {WALLET_COPY.disconnect}
                </Button>
                <Button
                    emphasis="outline"
                    tone="neutral"
                    onClick={onSwitch}
                    iconStart={
                        <HugeiconsIcon
                            aria-hidden
                            icon={ArrowLeftRightIcon}
                            strokeWidth={ICON_STROKE_WIDTH}
                        />
                    }
                >
                    {WALLET_COPY.switchWallet}
                </Button>
            </DialogFooter>
        </>
    );
}
