import type { ConnectionConfig } from "@solana/web3.js";
import { API_BASE_URL } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import type { InvoiceResponseDto } from "@/lib/contract/schemas";

export type Network = InvoiceResponseDto["network"];

export const DEFAULT_NETWORK: Network = "DEVNET";

export const CONNECTION_CONFIG: ConnectionConfig = { commitment: "confirmed" };

export const rpcEndpoint = (network: Network): string =>
    `${API_BASE_URL}${routes.rpcForward(network)}`;
