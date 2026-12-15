import type { CacheService } from '../../../common/cache/cache.service';
import { HistoryRange } from '../../../common/enums/market';
import type { CoinGeckoClient } from './coingecko.client';
import { type BucketPlan, toCandles } from './history.mappers';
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

type Point = [number, string | null];

const chart = (prices: Point[], volumes: Point[] = []) => ({
    prices,
    total_volumes: volumes,
});

const findMock = () =>
    jest.fn<Promise<unknown>, [string, Record<string, string>, unknown]>();

/** Unix seconds to CoinGecko's millisecond timestamps. */
const ms = (seconds: number) => seconds * 1_000;

const HOUR = 3_600;
const DAY = 86_400;

const plan = (over: Partial<BucketPlan> = {}): BucketPlan => ({
    bucketSeconds: 4 * HOUR,
    offsetSeconds: 0,
    count: 42,
    volumeWindowSeconds: DAY,
    ...over,
});

describe('history mappers', () => {
    it('buckets price samples into scaled OHLC candles, oldest first', () => {
        const candles = toCandles(
            chart([
                [ms(4 * HOUR + 60), '0.000011'],
                [ms(0), '2'],
                [ms(HOUR), '3'],
                [ms(2 * HOUR), '1'],
                [ms(3 * HOUR), '2.5'],
            ]),
            plan(),
        );
        expect(candles.map((c) => c.t)).toEqual([0, 4 * HOUR]);
        expect(candles[0].o).toBe(2_000_000_000_000n);
        expect(candles[0].h).toBe(3_000_000_000_000n);
        expect(candles[0].l).toBe(1_000_000_000_000n);
        expect(candles[0].c).toBe(2_500_000_000_000n);
        expect(candles[1].o).toBe(11_000_000n);
        expect(candles[1].c).toBe(11_000_000n);
    });

    it('skips null samples and keeps only the newest `count` buckets', () => {
        const candles = toCandles(
            chart([
                [ms(0), '1'],
                [ms(4 * HOUR), null],
                [ms(8 * HOUR), '2'],
                [ms(12 * HOUR), '3'],
            ]),
            plan({ count: 2 }),
        );
        expect(candles.map((c) => c.t)).toEqual([8 * HOUR, 12 * HOUR]);
    });

    it('sums daily 24 h volumes over a Monday-aligned week', () => {
        const monday = 4 * DAY;
        const days = Array.from({ length: 7 }, (_, i) => monday + i * DAY);
        const candles = toCandles(
            chart(
                days.map((t): Point => [ms(t), '1']),
                days.map((t): Point => [ms(t), '10']),
            ),
            plan({ bucketSeconds: 7 * DAY, offsetSeconds: 4 * DAY, count: 52 }),
        );
        expect(candles).toHaveLength(1);
        expect(candles[0].t).toBe(monday);
        expect(candles[0].v).toBe(70_000_000n);
    });

    it('scales a rolling 24 h volume down to a 4 h bucket', () => {
        const candles = toCandles(
            chart([[ms(0), '1']], [[ms(0), '60']]),
            plan(),
        );
        expect(candles[0].v).toBe(10_000_000n);
    });
});

describe('TokenHistoryService', () => {
    it('reads the free market_chart series for 7D and caches the candles', async () => {
        const find = findMock().mockResolvedValue(
            chart([
                [ms(0), '1'],
                [ms(4 * HOUR), '2'],
            ]),
        );
        const service = new TokenHistoryService(
            { find } as unknown as CoinGeckoClient,
            memoryCache(),
        );
        const first = await service.candles(BONK, HistoryRange.WEEK);
        const again = await service.candles(BONK, HistoryRange.WEEK);
        expect(find).toHaveBeenCalledTimes(1);
        expect(find.mock.calls[0][0]).toBe(
            `/coins/solana/contract/${BONK}/market_chart`,
        );
        expect(find.mock.calls[0][1]).toEqual({
            vs_currency: 'usd',
            days: '7',
        });
        expect(first.map((c) => c.t)).toEqual([0, 4 * HOUR]);
        expect(again).toEqual(first);
    });

    it.each([
        [HistoryRange.DAY, '1'],
        [HistoryRange.MONTH, '30'],
        [HistoryRange.YEAR, '365'],
    ])('asks for the %s window in one call', async (range, days) => {
        const find = findMock().mockResolvedValue(chart([]));
        const service = new TokenHistoryService(
            { find } as unknown as CoinGeckoClient,
            memoryCache(),
        );
        await expect(service.candles(BONK, range)).resolves.toEqual([]);
        expect(find).toHaveBeenCalledTimes(1);
        expect(find.mock.calls[0][1]).toMatchObject({ days });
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
