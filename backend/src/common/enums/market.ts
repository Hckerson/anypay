import { FiatCurrency, SafetyLevel } from '../../../generated/prisma/enums';

export { SafetyLevel };

// ─── CoinGecko API ───────────────────────────────────────────────────────────

export const DEFAULT_COINGECKO_API_BASE_URL =
    'https://pro-api.coingecko.com/api/v3';

export const COINGECKO_API_KEY_HEADER = 'x-cg-pro-api-key';

export const COINGECKO_TIMEOUT_MS = 8_000;

export const COINGECKO_NETWORK = 'solana';

export const COINGECKO_SIMPLE_PRICE_PATH = '/simple/price';

export const coingeckoTokenPricePath = (addresses: string[]): string =>
    `/onchain/simple/networks/${COINGECKO_NETWORK}/token_price/${addresses.join(',')}`;

export const coingeckoTokenInfoPath = (address: string): string =>
    `/onchain/networks/${COINGECKO_NETWORK}/tokens/${address}/info`;

export const coingeckoWalletBalancesPath = (address: string): string =>
    `/onchain/wallets/${address}/balances`;

/** The onchain token_price endpoint accepts at most this many addresses per call. */
export const COINGECKO_MAX_PRICE_BATCH = 100;

/** The wallet balances endpoint's page-size ceiling; one page covers a checkout. */
export const COINGECKO_WALLET_PER_PAGE = 100;

/** CoinGecko coin id whose `/simple/price` row gives fiat units per 1 USDC. */
export const USDC_COIN_ID = 'usd-coin';

export const FIAT_VS_CURRENCY: Record<FiatCurrency, string> = {
    NGN: 'ngn',
    USD: 'usd',
    EUR: 'eur',
    GBP: 'gbp',
};

/** `token_type` value CoinGecko gives a chain's native coin in wallet balances. */
export const COINGECKO_NATIVE_TOKEN_TYPE = 'native';

/** CoinGecko authority values meaning "renounced". Anything else names an authority. */
export const AUTHORITY_RENOUNCED: readonly string[] = ['no', 'none', 'false'];

/** CoinGecko `is_honeypot` value when it could not tell. */
export const HONEYPOT_UNKNOWN = 'unknown';

// ─── Cache (Redis, seconds) ─────────────────────────────────────────────────

export const MARKET_CACHE_PREFIX = 'market';

export const FX_CACHE_TTL_SECONDS = 30;

export const PRICE_CACHE_TTL_SECONDS = 20;

export const BALANCES_CACHE_TTL_SECONDS = 15;

export const TOKEN_INFO_CACHE_TTL_SECONDS = 600;

// ─── Safety rules (BR-7) ─────────────────────────────────────────────────────

/** Bumped whenever a threshold below changes, so a stored assessment names its rules (G5). */
export const SAFETY_RULES_VERSION = 1;

/** Top-10 holders above this share (basis points of supply) is risky. */
export const SAFETY_MAX_TOP10_BPS = 5_000;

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
}

export const EXCLUDED_REASON_TEXT: Record<ExcludedReason, string> = {
    [ExcludedReason.NO_PRICE]: 'No price',
    [ExcludedReason.NO_ROUTE]: "Can't swap",
    [ExcludedReason.NOT_ON_NETWORK]: 'Not payable on this network',
};

/** `/preview/scan` reads CoinGecko for any address, so it gets a tighter limit per minute. */
export const PREVIEW_THROTTLE_LIMIT = 10;

/** Attribution named in market responses (BR-9); the UI links it to the CoinGecko API page. */
export const MARKET_DATA_SOURCE = 'CoinGecko API';

/** Labels for the two devnet settlement assets (CoinGecko has no devnet data to name them). */
export const DEVNET_TOKEN_LABEL = {
    SOL: { symbol: 'SOL', name: 'Solana' },
    USDC: { symbol: 'USDC', name: 'USD Coin (devnet)' },
} as const;
