import { Injectable } from '@nestjs/common';
import { CacheService } from '../../../common/cache/cache.service';
import {
    HISTORY_VS_CURRENCY,
    coingeckoContractChartPath,
} from '../../../common/enums/coingecko';
import {
    HISTORY_RANGE_PLAN,
    VOLUME_WINDOW_SECONDS,
    type HistoryRange,
} from '../../../common/enums/market';
import { CoinGeckoClient } from './coingecko.client';
import { marketChartSchema } from './coingecko.schema';
import {
    type CachedCandle,
    type Candle,
    fromCachedCandle,
    toCachedCandle,
    toCandles,
} from './history.mappers';
import { MarketCache, marketKey } from './market-cache';

/**
 * A mint's USD price history, bucketed into candles from CoinGecko's coin-by-contract
 * `market_chart` series (free and demo plans; owner row 94), cached per range. A token
 * CoinGecko doesn't know has no candles; an outage is PRICE_UNAVAILABLE (BR-8).
 */
@Injectable()
export class TokenHistoryService {
    private readonly store: MarketCache;

    constructor(
        private readonly client: CoinGeckoClient,
        cache: CacheService,
    ) {
        this.store = new MarketCache(cache);
    }

    async candles(mint: string, range: HistoryRange): Promise<Candle[]> {
        const plan = HISTORY_RANGE_PLAN[range];
        const rows = await this.store.cached<CachedCandle[]>(
            marketKey('history', mint, range),
            plan.ttlSeconds,
            async () => {
                const body = await this.client.find(
                    coingeckoContractChartPath(mint),
                    {
                        vs_currency: HISTORY_VS_CURRENCY,
                        days: String(plan.days),
                    },
                    marketChartSchema,
                );
                if (!body) return [];
                return toCandles(body, {
                    ...plan,
                    volumeWindowSeconds: VOLUME_WINDOW_SECONDS,
                }).map(toCachedCandle);
            },
        );
        return rows.map(fromCachedCandle);
    }
}
