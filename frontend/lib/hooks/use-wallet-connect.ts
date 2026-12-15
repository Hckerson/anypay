import { WalletReadyState, type WalletName } from "@solana/wallet-adapter-base";
import { useWallet } from "@solana/wallet-adapter-react";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import { announce } from "@/lib/announce";
import {
    WALLET_COPY,
    WALLET_TRIGGER,
    WALLET_VIEW,
    type WalletTrigger,
    type WalletView,
} from "@/lib/wallet/constants";
import {
    clearWalletError,
    readServerWalletError,
    readWalletError,
    subscribeWalletError,
    type WalletErrorKind,
} from "@/lib/wallet/errors";
import { byPreference } from "@/lib/wallet/links";

export type WalletOption = { name: WalletName; icon: string; detected: boolean };

const READY: ReadonlySet<WalletReadyState> = new Set([
    WalletReadyState.Installed,
    WalletReadyState.Loadable,
]);

const subscribeNothing = () => () => {};

export function useWalletConnect({ keepOpen = false }: { keepOpen?: boolean } = {}) {
    const { wallets, wallet, publicKey, connected, connecting, select, connect, disconnect } =
        useWallet();
    const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
    const failure = useSyncExternalStore(
        subscribeWalletError,
        readWalletError,
        readServerWalletError,
    );
    const [open, setOpen] = useState(false);
    const [switching, setSwitching] = useState(false);
    const [wasConnected, setWasConnected] = useState(connected);
    if (connected !== wasConnected) {
        setWasConnected(connected);
        if (connected) {
            if (!keepOpen) setOpen(false);
            setSwitching(false);
        }
    }

    const walletName = wallet?.adapter.name ?? null;
    const announced = useRef(connected);
    useEffect(() => {
        if (announced.current === connected) return;
        announced.current = connected;
        announce(
            connected && walletName
                ? WALLET_COPY.announceConnected(walletName)
                : WALLET_COPY.announceDisconnected,
        );
    }, [connected, walletName]);

    const options = useMemo<WalletOption[]>(
        () =>
            wallets
                .filter(({ readyState }) => READY.has(readyState))
                .map(({ adapter, readyState }) => ({
                    name: adapter.name,
                    icon: adapter.icon,
                    detected: readyState === WalletReadyState.Installed,
                }))
                .sort(byPreference),
        [wallets],
    );

    const choose = useCallback(
        (name: WalletName) => {
            clearWalletError();
            if (name === walletName && !connected) {
                connect().catch(() => undefined);
                return;
            }
            select(name);
        },
        [connect, connected, select, walletName],
    );

    const disconnectWallet = useCallback(() => {
        setOpen(false);
        disconnect().catch(() => undefined);
    }, [disconnect]);

    const onOpenChange = useCallback((next: boolean) => {
        setOpen(next);
        if (next) return;
        setSwitching(false);
        clearWalletError();
    }, []);

    const errorFor = (name: string): WalletErrorKind | null =>
        failure && (failure.walletName ?? walletName) === name ? failure.kind : null;

    const address = publicKey?.toBase58() ?? null;
    const view: WalletView =
        connected && !switching
            ? WALLET_VIEW.account
            : options.length
              ? WALLET_VIEW.choose
              : WALLET_VIEW.none;
    const trigger: WalletTrigger = !mounted
        ? WALLET_TRIGGER.idle
        : connected && address
          ? WALLET_TRIGGER.connected
          : connecting
            ? WALLET_TRIGGER.restoring
            : WALLET_TRIGGER.idle;

    return {
        trigger,
        view,
        open,
        onOpenChange,
        options,
        pending: connecting ? walletName : null,
        errorFor,
        choose,
        switchWallet: () => setSwitching(true),
        disconnectWallet,
        walletName,
        walletIcon: wallet?.adapter.icon ?? null,
        address,
    };
}

export type WalletConnectState = ReturnType<typeof useWalletConnect>;
