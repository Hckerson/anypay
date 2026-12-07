"use client";

import { useNetworkMode } from "@/components/buyer-flow/providers/network-provider";
import type { Network } from "@/lib/buyer-flow/types/contracts";

const NETWORK_LABELS: Record<Network, string> = {
  devnet: "Test",
  mainnet: "Mainnet",
};

export default function NetworkControl({ interactive }: { interactive: boolean }) {
  const { network, setNetwork } = useNetworkMode();

  if (!interactive) {
    return (
      <div className={`network-indicator network-indicator--${network}`} aria-label={`Network: ${NETWORK_LABELS[network]}`}>
        <span className="network-indicator__dot" />
        <span>Network</span>
        <strong>{NETWORK_LABELS[network]}</strong>
      </div>
    );
  }

  return (
    <div className="network-switch" role="group" aria-label="Select invoice network">
      <div className="network-switch__options">
        <span className={`network-switch__thumb ${network === "mainnet" ? "network-switch__thumb--mainnet" : ""}`} aria-hidden="true" />
        <button
          type="button"
          className={network === "devnet" ? "is-active" : ""}
          aria-pressed={network === "devnet"}
          aria-label="Use Solana test network"
          title="Solana devnet · test tokens only"
          onClick={() => setNetwork("devnet")}
        >
          Test
        </button>
        <button
          type="button"
          className={network === "mainnet" ? "is-active" : ""}
          aria-pressed={network === "mainnet"}
          aria-label="Use Solana mainnet"
          title="Solana mainnet · preview only, no funds move"
          onClick={() => setNetwork("mainnet")}
        >
          Mainnet
        </button>
      </div>
    </div>
  );
}
