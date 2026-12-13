import { priceToScaled, usdToMicro } from '../../../lib/valuation';
import type { OhlcvBody } from './coingecko.schema';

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

const scaled = (value: string): bigint => priceToScaled(value) ?? 0n;

/** CoinGecko rows (newest first) as candles, oldest first. */
export const toCandles = (
    rows: OhlcvBody['data']['attributes']['ohlcv_list'],
): Candle[] =>
    rows
        .map(([t, o, h, l, c, v]) => ({
            t,
            o: scaled(o),
            h: scaled(h),
            l: scaled(l),
            c: scaled(c),
            v: usdToMicro(v) ?? 0n,
        }))
        .sort((a, b) => a.t - b.t);

const maxOf = (values: bigint[]): bigint =>
    values.reduce((m, v) => (v > m ? v : m));

const minOf = (values: bigint[]): bigint =>
    values.reduce((m, v) => (v < m ? v : m));

/**
 * Merges every `size` consecutive candles into one, aligned to the newest candle so
 * the latest period is always whole; a partial group at the oldest end is dropped.
 */
export const groupCandles = (candles: Candle[], size: number): Candle[] => {
    if (size <= 1) return candles;
    const out: Candle[] = [];
    for (let end = candles.length; end - size >= 0; end -= size) {
        const part = candles.slice(end - size, end);
        out.unshift({
            t: part[0].t,
            o: part[0].o,
            h: maxOf(part.map((p) => p.h)),
            l: minOf(part.map((p) => p.l)),
            c: part[part.length - 1].c,
            v: part.reduce((sum, p) => sum + p.v, 0n),
        });
    }
    return out;
};

/** Drops repeated timestamps where two pages overlap, keeping the first seen. */
export const uniqueCandles = (candles: Candle[]): Candle[] => {
    const seen = new Set<number>();
    return candles.filter((c) => !seen.has(c.t) && seen.add(c.t));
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
