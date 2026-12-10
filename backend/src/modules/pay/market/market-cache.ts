import { Logger } from '@nestjs/common';
import { CacheService } from '../../../common/cache/cache.service';
import { CACHE_TIMEOUT_MS } from '../../../common/enums/cache';
import { FiatCurrency } from '../../../../generated/prisma/enums';
import {
    MARKET_CACHE_PREFIX,
    PRICE_CACHE_TTL_SECONDS,
} from '../../../common/enums/market';
import { withTimeout } from '../../../lib/with-timeout';
import type { TokenMarket, WalletHolding } from './market.port';

/** JSON-safe cache form of a TokenMarket (bigints as decimal strings). */
export type CachedMarket = {
    p: string;
    c: number | null;
    r: string | null;
} | null;

export type CachedHolding = Omit<
    WalletHolding,
    'balanceBaseUnits' | 'market'
> & {
    balance: string;
    market: CachedMarket;
};

export const toCachedMarket = (m: TokenMarket | null): CachedMarket =>
    m && {
        p: m.priceUsdScaled.toString(),
        c: m.change24hBps,
        r: m.reserveUsdMicro?.toString() ?? null,
    };

export const fromCachedMarket = (c: CachedMarket): TokenMarket | null =>
    c && {
        priceUsdScaled: BigInt(c.p),
        change24hBps: c.c,
        reserveUsdMicro: c.r === null ? null : BigInt(c.r),
    };

export const toCachedHolding = ({
    balanceBaseUnits,
    market,
    ...rest
}: WalletHolding): CachedHolding => ({
    ...rest,
    balance: balanceBaseUnits.toString(),
    market: toCachedMarket(market),
});

export const fromCachedHolding = ({
    balance,
    market,
    ...rest
}: CachedHolding): WalletHolding => ({
    ...rest,
    balanceBaseUnits: BigInt(balance),
    market: fromCachedMarket(market),
});

export const fromCachedFx = (
    rates: Record<FiatCurrency, string>,
): Record<FiatCurrency, bigint> =>
    Object.fromEntries(
        Object.entries(rates).map(([c, v]) => [c, BigInt(v)]),
    ) as Record<FiatCurrency, bigint>;

export const marketKey = (...parts: string[]): string =>
    [MARKET_CACHE_PREFIX, ...parts].join(':');

/**
 * The market cache only saves CoinGecko credits: an outage or a slow answer
 * (past CACHE_TIMEOUT_MS) is a miss, never stale data and never a stall.
 */
export class MarketCache {
    private readonly logger = new Logger(MarketCache.name);

    constructor(private readonly cache: CacheService) {}

    async cached<T>(
        key: string,
        ttlSeconds: number,
        load: () => Promise<T>,
    ): Promise<T> {
        const hit = await this.read<T>(key);
        if (hit !== null) return hit;
        const fresh = await load();
        await this.write(key, fresh, ttlSeconds);
        return fresh;
    }

    async read<T>(key: string): Promise<T | null> {
        try {
            return await withTimeout(
                this.cache.getJson<T>(key),
                CACHE_TIMEOUT_MS,
            );
        } catch (error) {
            this.noteError(error);
            return null;
        }
    }

    async write<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
        try {
            await withTimeout(
                this.cache.setJson(key, value, ttlSeconds),
                CACHE_TIMEOUT_MS,
            );
        } catch (error) {
            this.noteError(error);
        }
    }

    /** Cached markets per mint; a mint absent from the map was not cached. */
    async readPrices(mints: string[]): Promise<Map<string, CachedMarket>> {
        const found = new Map<string, CachedMarket>();
        await Promise.all(
            mints.map(async (mint) => {
                const hit = await this.read<{ v: CachedMarket }>(
                    marketKey('price', mint),
                );
                if (hit) found.set(mint, hit.v);
            }),
        );
        return found;
    }

    /** Caches every market, "no price" (null) included, in parallel. */
    async writePrices(
        markets: Record<string, TokenMarket | null>,
    ): Promise<void> {
        await Promise.all(
            Object.entries(markets).map(([mint, market]) =>
                this.write(
                    marketKey('price', mint),
                    { v: toCachedMarket(market) },
                    PRICE_CACHE_TTL_SECONDS,
                ),
            ),
        );
    }

    private noteError(error: unknown): void {
        const reason = error instanceof Error ? error.name : 'unknown';
        this.logger.warn(
            `market cache unavailable (${reason}); calling CoinGecko`,
        );
    }
}
