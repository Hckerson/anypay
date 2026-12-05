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

/** Substring of the RPC error when a transaction's blockhash has already expired. */
export const BLOCKHASH_NOT_FOUND = 'Blockhash not found';

/** USDC is the unit of account: one whole token is exactly one dollar. */
export const USDC_PRICE_USD_SCALED = 10n ** BigInt(PRICE_USD_SCALE);
