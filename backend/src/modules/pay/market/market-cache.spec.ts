import { Logger } from '@nestjs/common';
import type { CacheService } from '../../../common/cache/cache.service';
import { CACHE_TIMEOUT_MS } from '../../../common/enums/cache';
import { PRICE_CACHE_TTL_SECONDS } from '../../../common/enums/market';
import {
    type CachedHolding,
    MarketCache,
    fromCachedHolding,
    marketKey,
    toCachedHolding,
} from './market-cache';

const never = () => new Promise<never>(() => undefined);

describe('MarketCache', () => {
    beforeEach(() => {
        jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    });
    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it('treats a cache that does not answer in time as a miss and loads fresh', async () => {
        jest.useFakeTimers();
        const store = new MarketCache({
            getJson: jest.fn(never),
            setJson: jest.fn(never),
        } as unknown as CacheService);
        const load = jest.fn().mockResolvedValue('fresh');

        const result = store.cached('k', 30, load);
        await jest.advanceTimersByTimeAsync(CACHE_TIMEOUT_MS);
        expect(load).toHaveBeenCalledTimes(1);
        await jest.advanceTimersByTimeAsync(CACHE_TIMEOUT_MS);

        await expect(result).resolves.toBe('fresh');
    });

    it('caches every price, "no price" included', async () => {
        const setJson = jest.fn().mockResolvedValue(undefined);
        const store = new MarketCache({
            setJson,
        } as unknown as CacheService);

        await store.writePrices({
            a: {
                priceUsdScaled: 5n,
                change24hBps: -10,
                reserveUsdMicro: null,
            },
            b: null,
        });

        expect(setJson).toHaveBeenCalledWith(
            marketKey('price', 'a'),
            { v: { p: '5', c: -10, r: null } },
            PRICE_CACHE_TTL_SECONDS,
        );
        expect(setJson).toHaveBeenCalledWith(
            marketKey('price', 'b'),
            { v: null },
            PRICE_CACHE_TTL_SECONDS,
        );
    });

    it('round-trips a holding through its JSON form without losing digits', () => {
        const holding = {
            mint: 'm',
            symbol: null,
            name: null,
            decimals: 9,
            balanceBaseUnits: 123_456_789_012_345_678_901n,
            market: {
                priceUsdScaled: 10n ** 30n,
                change24hBps: null,
                reserveUsdMicro: 7n,
            },
        };
        const json = JSON.parse(
            JSON.stringify(toCachedHolding(holding)),
        ) as CachedHolding;
        expect(fromCachedHolding(json)).toEqual(holding);
    });
});
