import { priceToScaled, usdToMicro } from '../../../lib/valuation';
import type { MarketChartBody } from './coingecko.schema';

/** One candle, money integer-scaled: prices by 10^PRICE_USD_SCALE, volume in USD micro-units. */
export interface Candle {
    t: number;
    o: bigint;
    h: bigint;
    l: bigint;
    c: bigint;
    v: bigint;
}

/** JSON-safe cache form of a Candle (bigints as decimal strings). */
export type CachedCandle = [number, string, string, string, string, string];

/** How price samples become candles: bucket width, edge offset, how many to keep. */
export interface BucketPlan {
    bucketSeconds: number;
    offsetSeconds: number;
    count: number;
    /** The span each volume sample covers (CoinGecko's rolling 24 h). */
    volumeWindowSeconds: number;
}

type Point = { t: number; value: bigint };

const MS_PER_SECOND = 1_000;

const points = (
    rows: MarketChartBody['prices'],
    toScaled: (value: string) => bigint | null,
): Point[] =>
    rows
        .flatMap(([ms, raw]) => {
            const value = raw === null ? null : toScaled(raw);
            return value === null
                ? []
                : [{ t: Math.floor(ms / MS_PER_SECOND), value }];
        })
        .sort((a, b) => a.t - b.t);

const bucketOf = (t: number, plan: BucketPlan): number =>
    t -
    ((((t - plan.offsetSeconds) % plan.bucketSeconds) + plan.bucketSeconds) %
        plan.bucketSeconds);

const groupBy = (list: Point[], plan: BucketPlan): Map<number, Point[]> => {
    const out = new Map<number, Point[]>();
    for (const p of list) {
        const key = bucketOf(p.t, plan);
        const bucket = out.get(key);
        if (bucket) bucket.push(p);
        else out.set(key, [p]);
    }
    return out;
};

const maxOf = (values: bigint[]): bigint =>
    values.reduce((m, v) => (v > m ? v : m));

const minOf = (values: bigint[]): bigint =>
    values.reduce((m, v) => (v < m ? v : m));

/**
 * A bucket's volume from rolling 24 h samples: their mean, scaled to the bucket's
 * width. Daily samples summed over a week give the week; hourly samples over a day
 * give the day; under a day it is the 24 h pace for that span, an estimate.
 */
const bucketVolume = (
    samples: Point[] | undefined,
    plan: BucketPlan,
): bigint => {
    if (!samples?.length) return 0n;
    const sum = samples.reduce((total, p) => total + p.value, 0n);
    return (
        (sum * BigInt(plan.bucketSeconds)) /
        (BigInt(samples.length) * BigInt(plan.volumeWindowSeconds))
    );
};

/**
 * CoinGecko `market_chart` price samples as candles, oldest first: open and close are
 * the first and last price in each bucket, high and low its extremes. The newest
 * `count` buckets are kept; the newest may still be filling.
 */
export const toCandles = (
    body: MarketChartBody,
    plan: BucketPlan,
): Candle[] => {
    const prices = groupBy(points(body.prices, priceToScaled), plan);
    const volumes = groupBy(points(body.total_volumes, usdToMicro), plan);
    return [...prices.entries()]
        .sort(([a], [b]) => a - b)
        .slice(-plan.count)
        .map(([t, part]) => ({
            t,
            o: part[0].value,
            h: maxOf(part.map((p) => p.value)),
            l: minOf(part.map((p) => p.value)),
            c: part[part.length - 1].value,
            v: bucketVolume(volumes.get(t), plan),
        }));
};

export const toCachedCandle = (c: Candle): CachedCandle => [
    c.t,
    c.o.toString(),
    c.h.toString(),
    c.l.toString(),
    c.c.toString(),
    c.v.toString(),
];

export const fromCachedCandle = ([t, o, h, l, c, v]: CachedCandle): Candle => ({
    t,
    o: BigInt(o),
    h: BigInt(h),
    l: BigInt(l),
    c: BigInt(c),
    v: BigInt(v),
});
