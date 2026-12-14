import { Injectable } from '@nestjs/common';
import { CacheService } from '../../../common/cache/cache.service';
import {
    OHLCV_CURRENCY,
    coingeckoTokenOhlcvPath,
} from '../../../common/enums/coingecko';
import {
    HISTORY_RANGE_PLAN,
    type HistoryRange,
} from '../../../common/enums/market';
import { CoinGeckoClient } from './coingecko.client';
import { ohlcvSchema } from './coingecko.schema';
import {
    type CachedCandle,
    type Candle,
    fromCachedCandle,
    groupCandles,
    toCachedCandle,
    toCandles,
    uniqueCandles,
} from './history.mappers';
import { MarketCache, marketKey } from './market-cache';

/**
 * A mint's USD price history from CoinGecko's token OHLCV endpoint, cached per range.
 * A token CoinGecko doesn't know has no candles; an outage is PRICE_UNAVAILABLE (BR-8).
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
                const pages: Candle[] = [];
                let before: number | null = null;
                for (let call = 0; call < plan.calls; call++) {
                    const page = await this.page(mint, range, before);
                    if (page.length === 0) break;
                    pages.unshift(...page);
                    before = page[0].t - 1;
                }
                const merged = uniqueCandles(pages).sort((a, b) => a.t - b.t);
                return groupCandles(merged, plan.group).map(toCachedCandle);
            },
        );
        return rows.map(fromCachedCandle);
    }

    private async page(
        mint: string,
        range: HistoryRange,
        before: number | null,
    ): Promise<Candle[]> {
        const plan = HISTORY_RANGE_PLAN[range];
        const body = await this.client.find(
            coingeckoTokenOhlcvPath(mint, plan.timeframe),
            {
                aggregate: String(plan.aggregate),
                limit: String(plan.limit),
                currency: OHLCV_CURRENCY,
                ...(before === null
                    ? {}
                    : { before_timestamp: String(before) }),
            },
            ohlcvSchema,
        );
        return body ? toCandles(body.data.attributes.ohlcv_list) : [];
    }
}
