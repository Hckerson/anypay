"use client";
import type { Adapter, WalletError } from "@solana/wallet-adapter-base";
import {
    ConnectionProvider,
    WalletProvider as AdapterWalletProvider,
} from "@solana/wallet-adapter-react";
import type { ReactNode } from "react";
import { CONNECTION_CONFIG, rpcEndpoint, type Network } from "@/lib/wallet/config";
import { setWalletError } from "@/lib/wallet/errors";

const NO_LEGACY_ADAPTERS: [] = [];

const publishError = (error: WalletError, adapter?: Adapter) => setWalletError(error, adapter?.name ?? null);

type WalletProviderProps = { network: Network; children: ReactNode };

export function WalletProvider({ network, children }: WalletProviderProps) {
    return (
        <ConnectionProvider
            endpoint={rpcEndpoint(network)}
            config={CONNECTION_CONFIG}
        >
            <AdapterWalletProvider wallets={NO_LEGACY_ADAPTERS} autoConnect onError={publishError}>
                {children}
            </AdapterWalletProvider>
        </ConnectionProvider>
    );
}
