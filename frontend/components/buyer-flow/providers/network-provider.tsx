"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Network } from "@/lib/buyer-flow/types/contracts";

interface NetworkContextValue {
  network: Network;
  setNetwork: (network: Network) => void;
}

const NetworkContext = createContext<NetworkContextValue | null>(null);

export default function NetworkProvider({ children }: { children: ReactNode }) {
  const [network, setNetwork] = useState<Network>("devnet");
  const value = useMemo(() => ({ network, setNetwork }), [network]);
  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
}

export function useNetworkMode(): NetworkContextValue {
  const context = useContext(NetworkContext);
  if (!context) throw new Error("useNetworkMode must be used inside NetworkProvider");
  return context;
}
