import type { Network } from "@/lib/wallet/config";

export const SOLSCAN_BASE_URL = "https://solscan.io";

const DEVNET_CLUSTER = "?cluster=devnet";

const cluster = (network: Network): string =>
    network === "DEVNET" ? DEVNET_CLUSTER : "";

export const explorerAccountUrl = (address: string, network: Network): string =>
    `${SOLSCAN_BASE_URL}/account/${address}${cluster(network)}`;

export const explorerTxUrl = (signature: string, network: Network): string =>
    `${SOLSCAN_BASE_URL}/tx/${signature}${cluster(network)}`;
