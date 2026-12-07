// Seam owned by cage4d; agreed with Emmanuel. Implementation: market.service.ts.
import type { FiatCurrency } from '../../../../generated/prisma/enums';
import type { SafetyInfo } from '../../../lib/safety';

export const MARKET_SERVICE = Symbol('MARKET_SERVICE');

export const MARKET_DATA_SERVICE = Symbol('MARKET_DATA_SERVICE');

/** Live market data for one mint. All money is integer-scaled. */
export interface TokenMarket {
    /** USD per whole token, scaled by 10^PRICE_USD_SCALE. */
    priceUsdScaled: bigint;
    /** Signed 24 h price change in basis points; null when not reported. */
    change24hBps: number | null;
    /** Top-pool liquidity in USD micro-units (6 decimals); null when not reported. */
    reserveUsdMicro: bigint | null;
}

/** One SPL token (or native SOL, as the wrapped-SOL mint) a wallet holds. */
export interface WalletHolding {
    mint: string;
    symbol: string | null;
    name: string | null;
    decimals: number;
    balanceBaseUnits: bigint;
    /** null means CoinGecko can't price it ("Can't price"). */
    market: TokenMarket | null;
}

/** CoinGecko token info: display metadata plus the safety signals of `lib/safety`. */
export interface TokenInfo extends SafetyInfo {
    mint: string;
    symbol: string | null;
    name: string | null;
    imageUrl: string | null;
}

export interface MarketService {
    /** Fiat units per 1 USDC for each currency, scaled by 10^FX_RATE_SCALE. */
    fxRates(): Promise<Record<FiatCurrency, bigint>>;

    /** USD per whole token for each mint, scaled by 10^PRICE_USD_SCALE; null means it can't be priced. */
    tokenPrices(mints: string[]): Promise<Record<string, bigint | null>>;
}

/** The rest of the market data, used by scan, preview, token detail and safety. */
export interface MarketDataService extends MarketService {
    /** Price, 24 h change and liquidity per mint; null means it can't be priced. */
    tokenMarkets(mints: string[]): Promise<Record<string, TokenMarket | null>>;

    /** A mainnet wallet's tokens, priced, largest value first (one CoinGecko call). */
    walletBalances(address: string): Promise<WalletHolding[]>;

    /** Safety signals and metadata for one mint; null when CoinGecko doesn't know it. */
    tokenInfo(mint: string): Promise<TokenInfo | null>;
}
