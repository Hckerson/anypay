"use client";

import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useId, useState } from "react";
import { WalletConnect } from "@/components/sections/wallet-connect";
import { DialogCreateHandle, DialogTrigger } from "@/components/ui/dialog";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { useWalletConnect } from "@/lib/hooks/use-wallet-connect";
import { useWalletSignIn } from "@/lib/hooks/use-wallet-sign-in";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { WALLET_CARD_ERROR } from "@/lib/ui/wallet-connect";
import { SIGN_IN_STATE, WALLET_SIGN_IN_COPY } from "@/lib/wallet/connect-copy";

export function WalletSignIn() {
    const wallet = useWalletConnect({ keepOpen: true });
    const signIn = useWalletSignIn();
    const [handle] = useState(DialogCreateHandle);
    const noticeId = useId();
    const { onOpenChange } = wallet;

    useEffect(() => {
        onOpenChange(true);
    }, [onOpenChange]);

    const name = wallet.walletName ?? "";
    const state = signIn.supported ? signIn.state : SIGN_IN_STATE.unsupported;
    const pending = state === SIGN_IN_STATE.pending;
    const notice = WALLET_SIGN_IN_COPY.message[state](name);
    const failed = Boolean(notice);

    const action = (
        <NdekoButton
            size="sm"
            onClick={signIn.start}
            disabled={pending || state === SIGN_IN_STATE.unsupported}
            focusableWhenDisabled
            aria-busy={pending || undefined}
            aria-describedby={failed ? noticeId : undefined}
        >
            {pending ? <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className="animate-spin" /> : null}
            {pending ? WALLET_SIGN_IN_COPY.pending(name) : failed ? WALLET_SIGN_IN_COPY.retry : WALLET_SIGN_IN_COPY.action}
        </NdekoButton>
    );

    return (
        <>
            <DialogTrigger handle={handle} render={<NdekoButton />}>
                {WALLET_SIGN_IN_COPY.open}
            </DialogTrigger>
            <WalletConnect
                wallet={wallet}
                handle={handle}
                next={{
                    description: WALLET_SIGN_IN_COPY.description(name),
                    action,
                    notice: (
                        <p id={noticeId} role="status" className={WALLET_CARD_ERROR}>
                            {notice ? <span className="block pt-3">{notice}</span> : null}
                        </p>
                    ),
                }}
            />
        </>
    );
}
