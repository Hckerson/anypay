"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useConnection } from "@solana/wallet-adapter-react";
import type { PublicKey } from "@solana/web3.js";
import { getReceipt, lockQuote, previewWallet, scanWallet } from "@/lib/buyer-flow/api";
import { getWalletAssets } from "@/lib/buyer-flow/solana/wallet-assets";

export function useWalletScan(invoiceId: string, enabled: boolean) {
  return useQuery({ queryKey: ["wallet", "scan", invoiceId], queryFn: () => scanWallet(invoiceId), enabled });
}

export function useWalletAssets(owner: PublicKey | null) {
  const { connection } = useConnection();
  return useQuery({
    queryKey: ["wallet", "assets", owner?.toBase58()],
    queryFn: () => {
      if (!owner) throw new Error("Connect a wallet to read its devnet assets.");
      return getWalletAssets(connection, owner);
    },
    enabled: owner !== null,
    staleTime: 15_000,
    retry: 1,
  });
}

export function useLockQuote() {
  return useMutation({ mutationFn: lockQuote });
}

export function useWalletPreview() {
  return useMutation({ mutationFn: previewWallet });
}

export function useReceipt(id: string) {
  return useQuery({ queryKey: ["receipt", id], queryFn: () => getReceipt(id), refetchInterval: (query) => query.state.data?.status === "confirming" ? 3000 : false });
}
