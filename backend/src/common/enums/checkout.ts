import { IntentStatus, SafetyLevel } from '../../../generated/prisma/enums';
import { PRICE_USD_SCALE } from './money';

export const SOL_DECIMALS = 9;

/** Lamports kept back for the network fee when a buyer pays in native SOL. */
export const SOL_FEE_HEADROOM_LAMPORTS = 10_000n;

/** Native SOL and USDC are settlement assets, so their quotes are never risk-flagged. */
export const SETTLEMENT_ASSET_SAFETY = SafetyLevel.SAFE;

export const PAYABLE_INTENT_STATUSES: readonly IntentStatus[] = [
    IntentStatus.OPEN,
    IntentStatus.PARTIAL,
];

/** USDC is the unit of account: one whole token is exactly one dollar. */
export const USDC_PRICE_USD_SCALED = 10n ** BigInt(PRICE_USD_SCALE);

/** Data size of a plain wallet (system) account, for its rent-exempt minimum. */
export const SYSTEM_ACCOUNT_SPACE = 0;

/** A status poll runs the verifier at most once per this interval per intent. */
export const STATUS_VERIFY_MIN_INTERVAL_MS = 2_000;

export const STATUS_VERIFY_TTL_SECONDS = Math.ceil(
    STATUS_VERIFY_MIN_INTERVAL_MS / 1000,
);

export const STATUS_VERIFY_KEY_PREFIX = 'pay:status-verify:';

/** A status poll waits at most this long for verification, then answers from the database. */
export const STATUS_VERIFY_BUDGET_MS = 2_500;

/**
 * The scan's estimate of a mainnet swap's network + priority fee and tip, for "covers" only.
 * The quote then checks the built transaction's exact fee.
 */
export const MAINNET_SCAN_FEE_ESTIMATE_LAMPORTS = 100_000n;

/** A dust plan pays with at most this many tokens (D3: 3 legs build in parallel in ≈3 s; 4 stalled Jupiter). */
export const MIX_MAX_LEGS = 3;

/** The largest holdings a dust plan considers: C(12, 3) = 220 sets at most. */
export const MIX_CANDIDATE_LIMIT = 12;
