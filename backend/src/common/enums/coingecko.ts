import { FiatCurrency } from '../../../generated/prisma/enums';

export const DEFAULT_COINGECKO_API_BASE_URL =
    'https://pro-api.coingecko.com/api/v3';

export const COINGECKO_API_KEY_HEADER = 'x-cg-pro-api-key';

/** Demo (free) keys are only accepted on the public host, under their own header. */
export const COINGECKO_DEMO_HOST = 'api.coingecko.com';

export const COINGECKO_DEMO_API_KEY_HEADER = 'x-cg-demo-api-key';

/** The key header the configured base URL expects: demo on the public host, pro elsewhere. */
export const coingeckoKeyHeader = (baseUrl: string): string =>
    new URL(baseUrl).hostname === COINGECKO_DEMO_HOST
        ? COINGECKO_DEMO_API_KEY_HEADER
        : COINGECKO_API_KEY_HEADER;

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

/** `/simple/price` query: USDC priced in every invoice currency. */
export const FX_QUERY = {
    ids: USDC_COIN_ID,
    vs_currencies: Object.values(FIAT_VS_CURRENCY).join(','),
};

/** Token price query extras: the 24 h move and pool reserve feed the safety rules. */
export const TOKEN_PRICE_QUERY = {
    include_24hr_price_change: 'true',
    include_total_reserve_in_usd: 'true',
};

export const WALLET_BALANCES_QUERY = {
    networks: COINGECKO_NETWORK,
    per_page: String(COINGECKO_WALLET_PER_PAGE),
};

/** CoinGecko's asset platform id for Solana in the coin-by-contract endpoints. */
export const COINGECKO_SOLANA_PLATFORM = 'solana';

/** `GET /coins/solana/contract/{address}/market_chart` (every plan, demo included; 365 days on demo). */
export const coingeckoContractChartPath = (address: string): string =>
    `/coins/${COINGECKO_SOLANA_PLATFORM}/contract/${address}/market_chart`;

/** History priced in USD, the quote every other market figure uses. */
export const HISTORY_VS_CURRENCY = 'usd';
