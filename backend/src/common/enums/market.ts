import { SafetyLevel } from '../../../generated/prisma/enums';

export { SafetyLevel };

// ─── Cache (Redis, seconds) ─────────────────────────────────────────────────

export const MARKET_CACHE_PREFIX = 'market';

export const FX_CACHE_TTL_SECONDS = 30;

export const PRICE_CACHE_TTL_SECONDS = 20;

export const BALANCES_CACHE_TTL_SECONDS = 15;

export const TOKEN_INFO_CACHE_TTL_SECONDS = 600;

// ─── Safety rules (BR-7) ─────────────────────────────────────────────────────

/** Bumped whenever a threshold below changes, so a stored assessment names its rules (G5). */
export const SAFETY_RULES_VERSION = 2;

/** Top-10 holders above this share (basis points of supply) is risky. */
export const SAFETY_MAX_TOP10_BPS = 5_000;

/**
 * Top-10 concentration is only CAUTION for an established token: pool liquidity at least
 * this (USD micro-units) and a GeckoTerminal score at least SAFETY_ESTABLISHED_MIN_GT_SCORE.
 * Measured 10 Dec: JUP, JTO and PUMP hold 54–65 % in treasury and vesting wallets with
 * $617k–$14M liquidity and scores 73–95; thin memecoins sat at $4.5k–$70k and 24–49.
 */
export const SAFETY_ESTABLISHED_MIN_LIQUIDITY_USD_MICRO = 500_000_000_000n;

export const SAFETY_ESTABLISHED_MIN_GT_SCORE = 60;

/** A GeckoTerminal score below this is risky. */
export const SAFETY_MIN_GT_SCORE = 40;

/** Pool liquidity below this (USD micro-units, 6 decimals) may cost more to sell. */
export const SAFETY_MIN_LIQUIDITY_USD_MICRO = 10_000_000_000n;

/** A 24 h price move beyond this (basis points, either direction) may cost more. */
export const SAFETY_MAX_MOVE_24H_BPS = 1_000;

export enum SafetyReasonCode {
    HONEYPOT = 'HONEYPOT',
    MINT_AUTHORITY = 'MINT_AUTHORITY',
    FREEZE_AUTHORITY = 'FREEZE_AUTHORITY',
    TOP_HOLDERS = 'TOP_HOLDERS',
    LOW_SCORE = 'LOW_SCORE',
    LOW_LIQUIDITY = 'LOW_LIQUIDITY',
    VOLATILE = 'VOLATILE',
    NO_DATA = 'NO_DATA',
}

/** Plain-English rule text (BR-12), stated to the user next to each badge. */
export const SAFETY_REASON_TEXT: Record<SafetyReasonCode, string> = {
    [SafetyReasonCode.HONEYPOT]: 'This token may not be sellable',
    [SafetyReasonCode.MINT_AUTHORITY]:
        'The creator can still mint more of this token',
    [SafetyReasonCode.FREEZE_AUTHORITY]:
        'The creator can still freeze this token in your wallet',
    [SafetyReasonCode.TOP_HOLDERS]: 'The top 10 holders own over half of it',
    [SafetyReasonCode.LOW_SCORE]: 'GeckoTerminal rates this token poorly',
    [SafetyReasonCode.LOW_LIQUIDITY]:
        'Little liquidity, so selling it may cost more',
    [SafetyReasonCode.VOLATILE]: 'Its price moved more than 10% in 24 hours',
    [SafetyReasonCode.NO_DATA]: "We couldn't check this token's safety",
};

/** Reasons that make a token RISKY; the rest make it CAUTION. */
export const RISKY_REASONS: readonly SafetyReasonCode[] = [
    SafetyReasonCode.HONEYPOT,
    SafetyReasonCode.MINT_AUTHORITY,
    SafetyReasonCode.FREEZE_AUTHORITY,
    SafetyReasonCode.TOP_HOLDERS,
    SafetyReasonCode.LOW_SCORE,
];

/** Ranking order: lower sorts first. */
export const SAFETY_RANK: Record<SafetyLevel, number> = {
    [SafetyLevel.SAFE]: 0,
    [SafetyLevel.CAUTION]: 1,
    [SafetyLevel.UNKNOWN]: 2,
    [SafetyLevel.RISKY]: 3,
};

// ─── Scan ────────────────────────────────────────────────────────────────────

/** Tokens per scan that get a safety check and a routed cost up front (the rest on expand). */
export const SCAN_DETAIL_LIMIT = 8;

export enum ExcludedReason {
    NO_PRICE = 'NO_PRICE',
    NO_ROUTE = 'NO_ROUTE',
    NOT_ON_NETWORK = 'NOT_ON_NETWORK',
    /** Enough of the token, but not enough SOL for the network fee and account rent. */
    NEEDS_SOL_FOR_FEES = 'NEEDS_SOL_FOR_FEES',
}

export const EXCLUDED_REASON_TEXT: Record<ExcludedReason, string> = {
    [ExcludedReason.NO_PRICE]: 'No price',
    [ExcludedReason.NO_ROUTE]: "Can't swap",
    [ExcludedReason.NOT_ON_NETWORK]: 'Not payable on this network',
    [ExcludedReason.NEEDS_SOL_FOR_FEES]: 'Needs a little SOL for network fees',
};

/** `/preview/scan` reads CoinGecko for any address, so it gets a tighter limit per minute. */
export const PREVIEW_THROTTLE_LIMIT = 10;

/** One checkout scan fans out to CoinGecko (wallet, up to 8 token infos) and up to 8 Jupiter quotes. */
export const SCAN_THROTTLE_LIMIT = 20;

/** `/tokens/{mint}/cost|safety` each call CoinGecko or Jupiter once per expand. */
export const TOKEN_DETAIL_THROTTLE_LIMIT = 30;

/** Attribution named in market responses (BR-9); the UI links it to the CoinGecko API page. */
export const MARKET_DATA_SOURCE = 'CoinGecko API';

/** Labels for the two devnet settlement assets (CoinGecko has no devnet data to name them). */
export const DEVNET_TOKEN_LABEL = {
    SOL: { symbol: 'SOL', name: 'Solana' },
    USDC: { symbol: 'USDC', name: 'USD Coin (devnet)' },
} as const;

/** PRICE_UNAVAILABLE as documented on GET /fx, where it means the exchange rates, not a token. */
export const FX_UNAVAILABLE_DESCRIPTION =
    'Live exchange rates are not available right now. Try again shortly';

// ─── Preview history and activity (P04, owner row 83) ────────────────────────

export enum HistoryRange {
    DAY = '24H',
    WEEK = '7D',
    MONTH = '30D',
    YEAR = '1Y',
}

export type OhlcvTimeframe = 'minute' | 'hour' | 'day';

/**
 * How each range is read from CoinGecko's token OHLCV endpoint, which allows only
 * minute 1/5/15, hour 1/4/12 and day 1 candles and six months per call. `group`
 * merges that many source candles into one, so every range lands on the candle
 * size the dashboard draws: 30 min, 4 h, daily and weekly.
 */
export const HISTORY_RANGE_PLAN: Record<
    HistoryRange,
    {
        timeframe: OhlcvTimeframe;
        aggregate: number;
        limit: number;
        calls: number;
        group: number;
        ttlSeconds: number;
    }
> = {
    [HistoryRange.DAY]: {
        timeframe: 'minute',
        aggregate: 15,
        limit: 96,
        calls: 1,
        group: 2,
        ttlSeconds: 60,
    },
    [HistoryRange.WEEK]: {
        timeframe: 'hour',
        aggregate: 4,
        limit: 42,
        calls: 1,
        group: 1,
        ttlSeconds: 300,
    },
    [HistoryRange.MONTH]: {
        timeframe: 'day',
        aggregate: 1,
        limit: 30,
        calls: 1,
        group: 1,
        ttlSeconds: 900,
    },
    [HistoryRange.YEAR]: {
        timeframe: 'day',
        aggregate: 1,
        limit: 182,
        calls: 2,
        group: 7,
        ttlSeconds: 3_600,
    },
};

/** Recent transactions read per preview; each one costs a parsed-transaction read. */
export const ACTIVITY_LIMIT = 5;

export const ACTIVITY_CACHE_TTL_SECONDS = 15;

/** Attribution for activity, which is read from the chain rather than CoinGecko. */
export const ACTIVITY_SOURCE = 'Solana RPC';

export enum ActivityKind {
    RECEIVED = 'RECEIVED',
    SENT = 'SENT',
    SWAP = 'SWAP',
    OTHER = 'OTHER',
}
