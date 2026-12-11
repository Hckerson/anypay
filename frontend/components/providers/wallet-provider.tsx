"use client";
import {
    ConnectionProvider,
    WalletProvider as AdapterWalletProvider,
} from "@solana/wallet-adapter-react";
import type { Adapter, WalletError } from "@solana/wallet-adapter-base";
import { useSyncExternalStore, type ReactNode } from "react";
import {
    CONNECTION_CONFIG,
    rpcEndpoint,
    type Network,
} from "@/lib/wallet/config";
import { setWalletError } from "@/lib/wallet/errors";

const WALLET_STANDARD_ONLY: [] = [];

const subscribeNothing = () => () => {};

const reportWalletError = (error: WalletError, adapter?: Adapter) =>
    setWalletError(error, adapter?.name ?? null);

export const WalletProvider = ({
    network,
    children,
}: {
    network: Network;
    children: ReactNode;
}) => {
    const mounted = useSyncExternalStore(
        subscribeNothing,
        () => true,
        () => false,
    );

    return (
        <ConnectionProvider
            endpoint={rpcEndpoint(network)}
            config={CONNECTION_CONFIG}
        >
            <AdapterWalletProvider
                wallets={WALLET_STANDARD_ONLY}
                autoConnect={mounted}
                onError={reportWalletError}
            >
                {children}
            </AdapterWalletProvider>
        </ConnectionProvider>
    );
};
