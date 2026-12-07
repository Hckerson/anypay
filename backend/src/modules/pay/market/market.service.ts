import { Injectable } from '@nestjs/common';
import { FiatCurrency } from '../../../../generated/prisma/enums';
import { CacheService } from '../../../common/cache/cache.service';
import {
    BALANCES_CACHE_TTL_SECONDS,
    FX_CACHE_TTL_SECONDS,
    TOKEN_INFO_CACHE_TTL_SECONDS,
} from '../../../common/enums/market';
import {
    COINGECKO_MAX_PRICE_BATCH,
    COINGECKO_SIMPLE_PRICE_PATH,
    FX_QUERY,
    TOKEN_PRICE_QUERY,
    WALLET_BALANCES_QUERY,
    coingeckoTokenInfoPath,
    coingeckoTokenPricePath,
    coingeckoWalletBalancesPath,
} from '../../../common/enums/coingecko';
import { CoinGeckoClient } from './coingecko.client';
import {
    simplePriceSchema,
    tokenInfoSchema,
    tokenPriceSchema,
    walletBalancesSchema,
} from './coingecko.schema';
import {
    MarketCache,
    fromCachedFx,
    fromCachedHolding,
    fromCachedMarket,
    marketKey,
    toCachedHolding,
    toCachedMarket,
} from './market-cache';
import {
    byHoldingValueDesc,
    mergeByMint,
    toFxRates,
    toHolding,
    toTokenMarkets,
} from './market.mappers';
import type {
    MarketDataService,
    TokenInfo,
    TokenMarket,
    WalletHolding,
} from './market.port';
import { toTokenInfo } from './token-info.mapper';

/**
 * CoinGecko market data, cached briefly. A CoinGecko failure is an error, never stale or invented data (BR-8); a cache outage or a slow cache is a miss.
 */
@Injectable()
export class CoinGeckoMarketService implements MarketDataService {
    private readonly store: MarketCache;

    constructor(
        private readonly client: CoinGeckoClient,
        cache: CacheService,
    ) {
        this.store = new MarketCache(cache);
    }

    async fxRates(): Promise<Record<FiatCurrency, bigint>> {
        const rates = await this.store.cached(
            marketKey('fx'),
            FX_CACHE_TTL_SECONDS,
            async () =>
                toFxRates(
                    await this.client.get(
                        COINGECKO_SIMPLE_PRICE_PATH,
                        FX_QUERY,
                        simplePriceSchema,
                    ),
                ),
        );
        return fromCachedFx(rates);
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
        const found = await this.store.readPrices(unique);
        const missing = unique.filter((mint) => !found.has(mint));
        for (let i = 0; i < missing.length; i += COINGECKO_MAX_PRICE_BATCH) {
            const batch = missing.slice(i, i + COINGECKO_MAX_PRICE_BATCH);
            const body = await this.client.get(
                coingeckoTokenPricePath(batch),
                TOKEN_PRICE_QUERY,
                tokenPriceSchema,
            );
            const fresh = toTokenMarkets(body, batch);
            for (const [mint, market] of Object.entries(fresh)) {
                found.set(mint, toCachedMarket(market));
            }
            await this.store.writePrices(fresh);
        }
        return Object.fromEntries(
            unique.map((mint) => [
                mint,
                fromCachedMarket(found.get(mint) ?? null),
            ]),
        );
    }

    async walletBalances(address: string): Promise<WalletHolding[]> {
        const rows = await this.store.cached(
            marketKey('balances', address),
            BALANCES_CACHE_TTL_SECONDS,
            async () => {
                const body = await this.client.get(
                    coingeckoWalletBalancesPath(address),
                    WALLET_BALANCES_QUERY,
                    walletBalancesSchema,
                );
                return mergeByMint(body.data.attributes.balances.map(toHolding))
                    .filter((h) => h.balanceBaseUnits > 0n)
                    .map(toCachedHolding);
            },
        );
        return rows.map(fromCachedHolding).sort(byHoldingValueDesc);
    }

    async tokenInfo(mint: string): Promise<TokenInfo | null> {
        const hit = await this.store.cached(
            marketKey('info', mint),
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
}
