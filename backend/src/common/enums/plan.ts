import { PayErrorCode } from './pay';

// ─── Dust plan (several tokens cover one bill) ───────────────────────────────

/** Picks after the first when a leg has no route or fails simulation (that mint is excluded). */
export const PLAN_REPICK_LIMIT = 2;

/**
 * Plans per minute per client. One plan makes up to (legs × ladder steps × picks) Jupiter
 * calls against a key that allows ~10/min, so this sits well under the scan's limit.
 */
export const PLAN_THROTTLE_LIMIT = 4;

/** A leg failing with one of these is swapped for the next candidate token. */
export const PLAN_REPICK_CODES: readonly PayErrorCode[] = [
    PayErrorCode.ROUTE_UNAVAILABLE,
    PayErrorCode.SIMULATION_FAILED,
    PayErrorCode.INSUFFICIENT_BALANCE,
    PayErrorCode.AMOUNT_TOO_SMALL,
];

/** Rent of one SPL token account (165 bytes): the relayer funds at most the buyer's and the vendor's USDC ATAs. */
export const PLAN_TOKEN_ACCOUNT_RENT_LAMPORTS = 2_039_280n;

export const PLAN_SPONSORED_ATAS = 2n;

/** A wallet's rent-exempt minimum (0-byte system account): a payer left between 0 and this fails. */
export const PLAN_WALLET_RENT_EXEMPT_LAMPORTS = 890_880n;

/** RISKY holdings a plan reports as skipped (most valuable first), so the preview can say why. */
export const PLAN_SKIPPED_LIMIT = 5;

/** Why a sponsored devnet plan leaves SOL out (the sponsored builders take USDC only). */
export const PLAN_SPONSORED_SOL_TEXT =
    'Fee cover works with USDC only. Turn it off to spend SOL and pay your own network fee.';
