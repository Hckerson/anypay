"use client";
import {
    ConnectionProvider,
    WalletProvider as AdapterWalletProvider,
} from "@solana/wallet-adapter-react";
import type { ReactNode } from "react";
import { CONNECTION_CONFIG, rpcEndpoint, type Network } from "@/lib/wallet/config";

const NO_LEGACY_ADAPTERS: [] = [];

type WalletProviderProps = { network: Network; children: ReactNode };

export function WalletProvider({ network, children }: WalletProviderProps) {
    return (
        <ConnectionProvider
            endpoint={rpcEndpoint(network)}
            config={CONNECTION_CONFIG}
        >
            <AdapterWalletProvider wallets={NO_LEGACY_ADAPTERS} autoConnect>
                {children}
            </AdapterWalletProvider>
        </ConnectionProvider>
    );
}
