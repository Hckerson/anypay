import type { Network } from "@/lib/buyer-flow/types/contracts";

export function solscanTransactionUrl(signature: string, network: Network): string {
  const cluster = network === "devnet" ? "?cluster=devnet" : "";
  return `https://solscan.io/tx/${encodeURIComponent(signature)}${cluster}`;
}

export function faucetUrl(): string {
  return "https://faucet.solana.com/";
}
