import { Network } from '../../../generated/prisma/enums';

// ─── Relayer (AnyPay pays the network fee, repaid in USDC in the same transaction) ───

/** Env var per network holding the relayer's secret key (base58 or a 64-byte JSON array). */
export const RELAYER_SECRET_KEY_ENV: Record<Network, string> = {
    [Network.DEVNET]: 'RELAYER_SECRET_KEY_DEVNET',
    [Network.MAINNET]: 'RELAYER_SECRET_KEY_MAINNET',
};

export const SPONSOR_ENABLED_ENV = 'SPONSOR_ENABLED';

export const SPONSOR_CAP_PER_HOUR_ENV = 'SPONSOR_CAP_PER_HOUR';

export const RELAYER_MIN_LAMPORTS_ENV = 'RELAYER_MIN_LAMPORTS';

export const SPONSOR_BUDGET_LAMPORTS_PER_HOUR_ENV =
    'SPONSOR_BUDGET_LAMPORTS_PER_HOUR';

export const DEFAULT_SPONSOR_ENABLED = false;

/** Sponsored transactions one wallet may get per window. */
export const DEFAULT_SPONSOR_CAP_PER_HOUR = 10;

/** Below this SOL balance (0.05 SOL) the relayer refuses to sponsor. */
export const DEFAULT_RELAYER_MIN_LAMPORTS = 50_000_000;

/**
 * Lamports the relayer may commit per network per window, summed over every co-signed
 * transaction's allowance (0.25 SOL: ~60 that create both accounts, thousands that don't).
 * Bounds total spend however many wallets an attacker rotates.
 */
export const DEFAULT_SPONSOR_BUDGET_LAMPORTS_PER_HOUR = 250_000_000;

/** Sponsored payments that failed on chain before a wallet is refused for the window. */
export const SPONSOR_FAILURE_LIMIT = 3;

/** The window of the cap, the budget and the failure block (two-bucket sliding). */
export const SPONSOR_WINDOW_SECONDS = 3_600;

export const SPONSOR_CAP_KEY_PREFIX = 'sponsor:cap';

export const SPONSOR_BUDGET_KEY_PREFIX = 'sponsor:budget';

export const SPONSOR_FAILURE_KEY_PREFIX = 'sponsor:failed';

/** A quote's claim marker, so a retry of the same transaction never counts twice. */
export const SPONSOR_QUOTE_KEY_PREFIX = 'sponsor:quote';

/** A quote's claim: being counted, then decided. A refusal keeps which refusal it was. */
export enum SponsorClaim {
    PENDING = 1,
    OK = 2,
    CAPPED = 3,
    UNAVAILABLE = 4,
}

/** A pending claim expires on its own, so a claimer that died never wedges its quote. */
export const SPONSOR_CLAIM_PENDING_SECONDS = 30;

/** A refusal is kept just long enough for concurrent duplicates; a later retry is re-checked. */
export const SPONSOR_CLAIM_REFUSED_SECONDS = 10;

/** How often a duplicate submit re-reads a pending claim (up to CACHE_TIMEOUT_MS). */
export const SPONSOR_CLAIM_POLL_MS = 50;

/** A Solana secret key: 32-byte seed + 32-byte public key. */
export const SECRET_KEY_BYTES = 64;

export const INVALID_SECRET_KEY =
    'Expected a Solana secret key: base58, or a JSON array of 64 bytes';

export const INVALID_BASE58 = 'Expected a base58 string';

/** The simulation error kind for a transaction whose blockhash has aged out. */
export const BLOCKHASH_NOT_FOUND_KIND = 'BlockhashNotFound';
