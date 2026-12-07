"use client";

import { IconRefresh } from "@tabler/icons-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletAssets } from "@/lib/buyer-flow/hooks/use-payment";
import { isBuyerSimulationMode } from "@/lib/buyer-flow/api";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";

export default function WalletAssets() {
    const simulationMode = isBuyerSimulationMode();
    const { connected, publicKey } = useWallet();
    const assets = useWalletAssets(connected ? publicKey : null);

    return (
        <Card
            className="wallet-assets-card"
            eyebrow="Live balances · Solana devnet"
            title="Assets in your wallet"
            action={
                <Button
                    variant="ghost"
                    size="sm"
                    loading={assets.isFetching}
                    disabled={assets.isFetching}
                    onClick={() => {
                        void assets.refetch();
                    }}
                    icon={<IconRefresh size={14} />}
                    aria-label="Refresh wallet assets"
                />
            }
        >
            <p className="wallet-assets-note">{connected && publicKey ? `Read-only balances from the connected address. ${simulationMode ? "Prices and payment options below are simulated." : "Payment options load separately from the API."}` : `Connect a wallet to view read-only devnet balances. ${simulationMode ? "Payment options remain simulated." : "Payment options load from the API."}`}</p>
            {!connected && <div className="wallet-assets-state">No wallet connected.</div>}
            {assets.isLoading && (
                <div className="wallet-assets-state" role="status">
                    Loading devnet assets…
                </div>
            )}
            {assets.isError && (
                <div className="wallet-assets-state wallet-assets-state--error" role="alert">
                    Couldn’t read this wallet’s devnet balances. Check the connection and retry.
                </div>
            )}
            {assets.data && assets.data.length === 1 && assets.data[0].balanceBaseUnits === "0" && <div className="wallet-assets-state">No SOL or SPL token balances were found on Solana devnet.</div>}
            {assets.data && (assets.data.length > 1 || assets.data[0].balanceBaseUnits !== "0") && (
                <ul className="wallet-assets-list">
                    {assets.data.map((asset) => (
                        <li className="wallet-asset" key={asset.mint}>
                            <span className="wallet-asset-symbol">{asset.symbol === "SOL" ? "◎" : asset.symbol.slice(0, 1)}</span>
                            <span className="wallet-asset-name">
                                <strong>{asset.symbol}</strong>
                                <small title={asset.mint}>{asset.mint === "native-sol" ? "Native balance" : asset.mint}</small>
                            </span>
                            <strong className="wallet-asset-balance">{asset.displayBalance}</strong>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
