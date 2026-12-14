import {
    WalletConnectionError,
    WalletNotReadyError,
    WalletWindowClosedError,
    type WalletError,
} from "@solana/wallet-adapter-base";

export const WALLET_ERROR_KIND = {
    rejected: "rejected",
    notReady: "notReady",
    failed: "failed",
} as const;

export type WalletErrorKind =
    (typeof WALLET_ERROR_KIND)[keyof typeof WALLET_ERROR_KIND];

export type WalletFailure = {
    kind: WalletErrorKind;
    walletName: string | null;
};

let state: WalletFailure | null = null;

const listeners = new Set<() => void>();

const publish = (next: WalletFailure | null) => {
    state = next;
    listeners.forEach((notify) => notify());
};

export const walletErrorKind = (error: WalletError): WalletErrorKind => {
    if (error instanceof WalletNotReadyError) return WALLET_ERROR_KIND.notReady;
    if (
        error instanceof WalletConnectionError ||
        error instanceof WalletWindowClosedError
    )
        return WALLET_ERROR_KIND.rejected;
    return WALLET_ERROR_KIND.failed;
};

export const setWalletError = (
    error: WalletError,
    walletName: string | null = null,
) => publish({ kind: walletErrorKind(error), walletName });

export const clearWalletError = () => {
    if (state) publish(null);
};

export const subscribeWalletError = (notify: () => void) => {
    listeners.add(notify);
    return () => {
        listeners.delete(notify);
    };
};

export const readWalletError = () => state;

export const readServerWalletError = (): WalletFailure | null => null;
