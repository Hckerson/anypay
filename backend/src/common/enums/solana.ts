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

/** Builds tried for a mainnet swap: each adds another SLIPPAGE_BPS of input pad. */
export const MAINNET_SWAP_PAD_ATTEMPTS = 2;

/** Smallest input pad per attempt, so SLIPPAGE_BPS=0 still widens the second build. */
export const MIN_SWAP_PAD_BPS = 50;

/** Fee maths for a quote's funding check (runtime defaults when no SetComputeUnitLimit is sent). */
export const LAMPORTS_PER_SIGNATURE = 5_000n;

export const DEFAULT_COMPUTE_UNITS_PER_INSTRUCTION = 200_000n;

export const MAX_COMPUTE_UNIT_LIMIT = 1_400_000n;

export const MICRO_LAMPORTS_PER_LAMPORT = 1_000_000n;

/** RPC message when a rebroadcast lands a transaction the cluster already has. */
export const ALREADY_PROCESSED = 'already been processed';

/** Simulation error kinds meaning the payer cannot cover the payment, its fee or new-account rent. */
export const INSUFFICIENT_FUNDS_ERROR_KINDS: readonly string[] = [
    'AccountNotFound',
    'InsufficientFundsForFee',
    'InsufficientFundsForRent',
];

/**
 * Simulation text with the same meaning. Matched on words, never on a bare custom error
 * code: those are numbered per program. "No record of a prior credit" is a fee payer with 0 SOL.
 */
export const INSUFFICIENT_FUNDS_TEXT =
    /insufficient (funds|lamports)|no record of a prior credit/i;

/** Substring of the RPC error when a transaction's blockhash has already expired. */
export const BLOCKHASH_NOT_FOUND = 'Blockhash not found';

/** web3.js reports a non-OK RPC response as `${status} ${statusText}: ${body}`; this is the rate-limit one. */
export const RPC_RATE_LIMITED_MESSAGE = /^429\b/;

/** DER SPKI header of an Ed25519 public key: prefixed to a 32-byte Solana key, node:crypto can verify with it. */
export const ED25519_SPKI_PREFIX = Buffer.from(
    '302a300506032b6570032100',
    'hex',
);

/**
 * Jupiter `maxAccounts` tried in turn until the swap transaction fits one packet (Phase 0:
 * JUP and WIF default routes ran 1,313+ bytes; 40 brought them to ~1,218). undefined = Jupiter's own.
 */
export const SWAP_MAX_ACCOUNTS_LADDER: readonly (number | undefined)[] = [
    undefined,
    40,
    32,
    24,
];

/** Compute-unit limit set on a sponsored swap: the simulated units plus 20%. */
export const SPONSORED_CU_HEADROOM_BPS = 12_000;

/** Signatures on a sponsored transaction: the buyer (token owner) and the relayer (fee payer). */
export const SPONSORED_SIGNATURES = 2n;

/** Reimbursement margin over the relayer's SOL cost, covering SOL's move within the quote TTL. */
export const SPONSOR_MARGIN_BPS = 1_000;

/** Hash of a sponsored transaction's message, stored on its quote and checked before co-signing. */
export const MESSAGE_HASH_ALGORITHM = 'sha256';

/**
 * Highest compute-unit price a sponsored transaction sets (µlamports). Jupiter suggested ~1,003
 * in Phase 0; capping it bounds the reimbursement quoted before the swap is built.
 */
export const SPONSORED_MAX_UNIT_PRICE = 100_000n;

/** Legs one atomic dust payment swaps in a single transaction (D1: 2 fit at default accounts). */
export const ATOMIC_MAX_LEGS = 2;

/** Wallet Standard chain ids (`@solana/wallet-standard-chains`), used in the SIWS message. */
export const SOLANA_CHAIN_ID: Record<Network, string> = {
    [Network.MAINNET]: 'solana:mainnet',
    [Network.DEVNET]: 'solana:devnet',
};
