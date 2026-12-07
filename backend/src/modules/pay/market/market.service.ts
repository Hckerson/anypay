import { Injectable, Logger } from '@nestjs/common';
import { FiatCurrency } from '../../../../generated/prisma/enums';
import { CacheService } from '../../../common/cache/cache.service';
import {
    BALANCES_CACHE_TTL_SECONDS,
    COINGECKO_MAX_PRICE_BATCH,
    COINGECKO_NETWORK,
    COINGECKO_SIMPLE_PRICE_PATH,
    COINGECKO_WALLET_PER_PAGE,
    FIAT_VS_CURRENCY,
    FX_CACHE_TTL_SECONDS,
    MARKET_CACHE_PREFIX,
    PRICE_CACHE_TTL_SECONDS,
    TOKEN_INFO_CACHE_TTL_SECONDS,
    USDC_COIN_ID,
    coingeckoTokenInfoPath,
    coingeckoTokenPricePath,
    coingeckoWalletBalancesPath,
} from '../../../common/enums/market';
import { CoinGeckoClient } from './coingecko.client';
import {
    simplePriceSchema,
    tokenInfoSchema,
    tokenPriceSchema,
    walletBalancesSchema,
} from './coingecko.schema';
import {
    type CachedMarket,
    fromCachedMarket,
    holdingValue,
    mergeByMint,
    toCachedMarket,
    toFxRates,
    toHolding,
    toTokenInfo,
    toTokenMarkets,
} from './market.mappers';
import type {
    MarketDataService,
    TokenInfo,
    TokenMarket,
    WalletHolding,
} from './market.port';

type CachedHolding = Omit<WalletHolding, 'balanceBaseUnits' | 'market'> & {
    balance: string;
    market: CachedMarket;
};

const key = (...parts: string[]) => [MARKET_CACHE_PREFIX, ...parts].join(':');

/**
 * CoinGecko-backed market data, cached briefly in Redis (prices 20 s, FX 30 s, balances 15 s,
 * token info 10 min). A cache miss calls CoinGecko; a CoinGecko failure is an error, never
 * stale or invented data (BR-8). The cache only saves credits, so a cache outage is a miss.
 */
@Injectable()
export class CoinGeckoMarketService implements MarketDataService {
    private readonly logger = new Logger(CoinGeckoMarketService.name);

    constructor(
        private readonly client: CoinGeckoClient,
        private readonly cache: CacheService,
    ) {}

    async fxRates(): Promise<Record<FiatCurrency, bigint>> {
        const rates = await this.cached(
            key('fx'),
            FX_CACHE_TTL_SECONDS,
            async () =>
                toFxRates(
                    await this.client.get(
                        COINGECKO_SIMPLE_PRICE_PATH,
                        {
                            ids: USDC_COIN_ID,
                            vs_currencies:
                                Object.values(FIAT_VS_CURRENCY).join(','),
                        },
                        simplePriceSchema,
                    ),
                ),
        );
        return Object.fromEntries(
            Object.entries(rates).map(([c, v]) => [c, BigInt(v)]),
        ) as Record<FiatCurrency, bigint>;
    }

    async tokenPrices(mints: string[]): Promise<Record<string, bigint | null>> {
        const markets = await this.tokenMarkets(mints);
        return Object.fromEntries(
            Object.entries(markets).map(([m, v]) => [
                m,
                v?.priceUsdScaled ?? null,
            ]),
        );
    }

    async tokenMarkets(
        mints: string[],
    ): Promise<Record<string, TokenMarket | null>> {
        const unique = [...new Set(mints)];
        const found = new Map<string, CachedMarket>();
        await Promise.all(
            unique.map(async (mint) => {
                const hit = await this.read<{ v: CachedMarket }>(
                    key('price', mint),
                );
                if (hit) found.set(mint, hit.v);
            }),
        );
        const missing = unique.filter((mint) => !found.has(mint));
        for (let i = 0; i < missing.length; i += COINGECKO_MAX_PRICE_BATCH) {
            const batch = missing.slice(i, i + COINGECKO_MAX_PRICE_BATCH);
            const body = await this.client.get(
                coingeckoTokenPricePath(batch),
                {
                    include_24hr_price_change: 'true',
                    include_total_reserve_in_usd: 'true',
                },
                tokenPriceSchema,
            );
            for (const [mint, market] of Object.entries(
                toTokenMarkets(body, batch),
            )) {
                const cached = toCachedMarket(market);
                found.set(mint, cached);
                await this.write(
                    key('price', mint),
                    { v: cached },
                    PRICE_CACHE_TTL_SECONDS,
                );
            }
        }
        return Object.fromEntries(
            unique.map((mint) => [
                mint,
                fromCachedMarket(found.get(mint) ?? null),
            ]),
        );
    }

    async walletBalances(address: string): Promise<WalletHolding[]> {
        const rows = await this.cached(
            key('balances', address),
            BALANCES_CACHE_TTL_SECONDS,
            async () => {
                const body = await this.client.get(
                    coingeckoWalletBalancesPath(address),
                    {
                        networks: COINGECKO_NETWORK,
                        per_page: String(COINGECKO_WALLET_PER_PAGE),
                    },
                    walletBalancesSchema,
                );
                return mergeByMint(body.data.attributes.balances.map(toHolding))
                    .filter((h) => h.balanceBaseUnits > 0n)
                    .map(
                        ({
                            balanceBaseUnits,
                            market,
                            ...rest
                        }): CachedHolding => ({
                            ...rest,
                            balance: balanceBaseUnits.toString(),
                            market: toCachedMarket(market),
                        }),
                    );
            },
        );
        return rows
            .map(({ balance, market, ...rest }) => ({
                ...rest,
                balanceBaseUnits: BigInt(balance),
                market: fromCachedMarket(market),
            }))
            .sort((a, b) => {
                const d = holdingValue(b) - holdingValue(a);
                return d === 0n ? 0 : d > 0n ? 1 : -1;
            });
    }

    async tokenInfo(mint: string): Promise<TokenInfo | null> {
        const hit = await this.cached(
            key('info', mint),
            TOKEN_INFO_CACHE_TTL_SECONDS,
            async () => {
                const body = await this.client.find(
                    coingeckoTokenInfoPath(mint),
                    {},
                    tokenInfoSchema,
                );
                return { v: body && toTokenInfo(body) };
            },
        );
        return hit.v;
    }

    private async cached<T>(
        cacheKey: string,
        ttlSeconds: number,
        load: () => Promise<T>,
    ): Promise<T> {
        const hit = await this.read<T>(cacheKey);
        if (hit !== null) return hit;
        const fresh = await load();
        await this.write(cacheKey, fresh, ttlSeconds);
        return fresh;
    }

    private async read<T>(cacheKey: string): Promise<T | null> {
        try {
            return await this.cache.getJson<T>(cacheKey);
        } catch (error) {
            this.noteCacheError(error);
            return null;
        }
    }

    private async write<T>(
        cacheKey: string,
        value: T,
        ttl: number,
    ): Promise<void> {
        try {
            await this.cache.setJson(cacheKey, value, ttl);
        } catch (error) {
            this.noteCacheError(error);
        }
    }

    private noteCacheError(error: unknown): void {
        const reason = error instanceof Error ? error.name : 'unknown';
        this.logger.warn(
            `market cache unavailable (${reason}); calling CoinGecko`,
        );
    }
}
