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

/**
 * How each range is read from CoinGecko's coin-by-contract `market_chart` price
 * series (free and demo plans; owner row 94). CoinGecko picks the sample step from
 * `days`: 5-minute for 1 day, hourly for 2 to 90 days, daily beyond. The prices are
 * bucketed into `count` candles of `bucketSeconds`, the size the dashboard draws:
 * 30 min, 4 h, daily and weekly. `offsetSeconds` moves bucket edges off the Unix
 * epoch (a Thursday), so weeks start on Monday 00:00 UTC.
 */
export const HISTORY_RANGE_PLAN: Record<
    HistoryRange,
    {
        days: number;
        bucketSeconds: number;
        offsetSeconds: number;
        count: number;
        ttlSeconds: number;
    }
> = {
    [HistoryRange.DAY]: {
        days: 1,
        bucketSeconds: 1_800,
        offsetSeconds: 0,
        count: 48,
        ttlSeconds: 60,
    },
    [HistoryRange.WEEK]: {
        days: 7,
        bucketSeconds: 14_400,
        offsetSeconds: 0,
        count: 42,
        ttlSeconds: 300,
    },
    [HistoryRange.MONTH]: {
        days: 30,
        bucketSeconds: 86_400,
        offsetSeconds: 0,
        count: 30,
        ttlSeconds: 900,
    },
    [HistoryRange.YEAR]: {
        days: 365,
        bucketSeconds: 604_800,
        offsetSeconds: 345_600,
        count: 52,
        ttlSeconds: 3_600,
    },
};

/** CoinGecko volumes in `market_chart` are rolling 24 h totals. */
export const VOLUME_WINDOW_SECONDS = 86_400;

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
