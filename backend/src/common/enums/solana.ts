import { Network } from '../../../generated/prisma/enums';

export const USDC_MINT: Record<Network, string> = {
    [Network.MAINNET]: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    [Network.DEVNET]: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
};

/** Env keys holding each network's RPC URL (keyed, so never logged). */
export const RPC_URL_ENV: Record<Network, string> = {
    [Network.MAINNET]: 'SOLANA_MAINNET_RPC_URL',
    [Network.DEVNET]: 'SOLANA_DEVNET_RPC_URL',
};

/** Read-only methods the browser may call through `POST /rpc/:network`. */
export const RPC_PROXY_ALLOWED_METHODS: readonly string[] = [
    'getLatestBlockhash',
    'getBalance',
    'getSignatureStatuses',
];

export const JSON_RPC_VERSION = '2.0';

export const JSON_RPC_INVALID_REQUEST = -32600;

export const JSON_RPC_METHOD_NOT_FOUND = -32601;

export const RPC_TIMEOUT_MS = 10_000;
