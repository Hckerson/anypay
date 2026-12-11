import {
    WalletConnectionError,
    WalletNotReadyError,
    WalletSignTransactionError,
    WalletWindowClosedError,
} from "@solana/wallet-adapter-base";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    clearWalletError,
    readWalletError,
    setWalletError,
    subscribeWalletError,
    WALLET_ERROR_KIND,
    walletErrorKind,
} from "@/lib/wallet/errors";

afterEach(() => clearWalletError());

describe("walletErrorKind", () => {
    it("reads a wallet that is not installed or unlocked as not ready", () => {
        expect(walletErrorKind(new WalletNotReadyError())).toBe(
            WALLET_ERROR_KIND.notReady,
        );
    });

    it("reads a declined or closed connect as rejected", () => {
        expect(walletErrorKind(new WalletConnectionError())).toBe(
            WALLET_ERROR_KIND.rejected,
        );
        expect(walletErrorKind(new WalletWindowClosedError())).toBe(
            WALLET_ERROR_KIND.rejected,
        );
    });

    it("reads any other wallet error as failed", () => {
        expect(walletErrorKind(new WalletSignTransactionError())).toBe(
            WALLET_ERROR_KIND.failed,
        );
    });
});

describe("wallet error store", () => {
    it("publishes the failure with its wallet and notifies subscribers", () => {
        const notify = vi.fn();
        const unsubscribe = subscribeWalletError(notify);
        setWalletError(new WalletNotReadyError(), "Phantom");
        expect(readWalletError()).toEqual({
            kind: WALLET_ERROR_KIND.notReady,
            walletName: "Phantom",
        });
        expect(notify).toHaveBeenCalledTimes(1);
        unsubscribe();
    });

    it("clears once and stays quiet when already clear", () => {
        setWalletError(new WalletConnectionError(), "Solflare");
        const notify = vi.fn();
        const unsubscribe = subscribeWalletError(notify);
        clearWalletError();
        clearWalletError();
        expect(readWalletError()).toBeNull();
        expect(notify).toHaveBeenCalledTimes(1);
        unsubscribe();
    });
});
