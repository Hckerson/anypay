import type { CacheService } from '../../../common/cache/cache.service';
import { HistoryRange } from '../../../common/enums/market';
import type { CoinGeckoClient } from './coingecko.client';
import { groupCandles, toCandles, uniqueCandles } from './history.mappers';
import { TokenHistoryService } from './token-history.service';

const BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';

const memoryCache = () => {
    const store = new Map<string, string>();
    return {
        getJson: jest.fn((k: string) => {
            const v = store.get(k);
            return Promise.resolve(v === undefined ? null : JSON.parse(v));
        }),
        setJson: jest.fn((k: string, v: unknown) => {
            store.set(k, JSON.stringify(v));
            return Promise.resolve();
        }),
    } as unknown as CacheService;
};

type Row = [number, string, string, string, string, string];

const body = (rows: Row[]) => ({ data: { attributes: { ohlcv_list: rows } } });

const findMock = () =>
    jest.fn<Promise<unknown>, [string, Record<string, string>, unknown]>();

const row = (t: number, price: string): Row => [
    t,
    price,
    price,
    price,
    price,
    '10',
];

describe('history mappers', () => {
    it('reads CoinGecko rows newest first into scaled candles, oldest first', () => {
        const candles = toCandles([
            [200, '2', '3', '1', '2.5', '100.5'],
            [100, '0.00001234', '1.2e-05', '1e-05', '0.000011', '7'],
        ]);
        expect(candles.map((c) => c.t)).toEqual([100, 200]);
        expect(candles[0].o).toBe(12_340_000n);
        expect(candles[0].h).toBe(12_000_000n);
        expect(candles[1].c).toBe(2_500_000_000_000n);
        expect(candles[1].v).toBe(100_500_000n);
    });

    it('groups from the newest candle and drops a partial oldest group', () => {
        const merged = groupCandles(
            toCandles([
                [1, '1', '4', '1', '2', '1'],
                [2, '2', '5', '2', '3', '1'],
                [3, '3', '9', '0.5', '4', '2'],
            ]),
            2,
        );
        expect(merged).toHaveLength(1);
        expect(merged[0]).toMatchObject({ t: 2, v: 3_000_000n });
        expect(merged[0].h).toBe(9_000_000_000_000n);
        expect(merged[0].l).toBe(500_000_000_000n);
    });

    it('drops repeated timestamps where pages overlap', () => {
        const once = uniqueCandles(
            toCandles([row(1, '1'), row(1, '2'), row(2, '3')]),
        );
        expect(once.map((c) => c.t)).toEqual([1, 2]);
    });
});

describe('TokenHistoryService', () => {
    it('reads one page for 7D at 4 h candles and caches the result', async () => {
        const find = findMock().mockResolvedValue(
            body([row(20, '2'), row(10, '1')]),
        );
        const service = new TokenHistoryService(
            { find } as unknown as CoinGeckoClient,
            memoryCache(),
        );
        const first = await service.candles(BONK, HistoryRange.WEEK);
        const again = await service.candles(BONK, HistoryRange.WEEK);
        expect(find).toHaveBeenCalledTimes(1);
        expect(find.mock.calls[0][0]).toBe(
            `/onchain/networks/solana/tokens/${BONK}/ohlcv/hour`,
        );
        expect(find.mock.calls[0][1]).toMatchObject({
            aggregate: '4',
            limit: '42',
            currency: 'usd',
        });
        expect(first.map((c) => c.t)).toEqual([10, 20]);
        expect(again).toEqual(first);
    });

    it('pages back once for 1Y and merges daily candles into weeks', async () => {
        const newer = Array.from({ length: 7 }, (_, i) =>
            row(100 + i, '2'),
        ).reverse();
        const older = Array.from({ length: 7 }, (_, i) =>
            row(90 + i, '1'),
        ).reverse();
        const find = findMock()
            .mockResolvedValueOnce(body(newer))
            .mockResolvedValueOnce(body(older));
        const service = new TokenHistoryService(
            { find } as unknown as CoinGeckoClient,
            memoryCache(),
        );
        const weeks = await service.candles(BONK, HistoryRange.YEAR);
        expect(find).toHaveBeenCalledTimes(2);
        expect(find.mock.calls[1][1]).toMatchObject({ before_timestamp: '99' });
        expect(weeks.map((c) => c.t)).toEqual([90, 100]);
    });

    it('gives no candles for a token CoinGecko does not know', async () => {
        const find = jest.fn().mockResolvedValue(null);
        const service = new TokenHistoryService(
            { find } as unknown as CoinGeckoClient,
            memoryCache(),
        );
        await expect(service.candles(BONK, HistoryRange.DAY)).resolves.toEqual(
            [],
        );
    });
});
