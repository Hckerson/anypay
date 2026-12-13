import type { SignupSeries, SignupTotal, StatsPeriod } from "@/lib/types/stats";
import { SERIES_LENGTH } from "@/lib/stats/constants";
import { keyStart, periodKey, seriesKeys, shiftStart, startOfPeriod } from "@/lib/stats/period";

export const SIGNUP_SOURCE_NAMES = ["Organic", "Paid", "Referral"] as const;

const SOURCE_BASES = [3200, 1900, 900];

const PERIOD_SCALE: Record<StatsPeriod, number> = { day: 0.007, month: 0.21, year: 2.4 };

const hashOf = (text: string) => [...text].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 2166136261);

const mulberry = (seed: number) => () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const sourceShares = (key: string): number[] => {
    const rand = mulberry(hashOf(`share:${key}`));
    const weights = SOURCE_BASES.map((base) => base * (0.86 + rand() * 0.28));
    const sum = weights.reduce((total, weight) => total + weight, 0);
    return weights.map((weight) => weight / sum);
};

export const splitBySource = (key: string, total: number): number[] => {
    const shares = sourceShares(key);
    const parts = shares.map((share) => Math.floor(share * total));
    const rest = total - parts.reduce((sum, part) => sum + part, 0);
    const order = shares
        .map((share, index) => ({ index, remainder: share * total - parts[index] }))
        .sort((a, b) => b.remainder - a.remainder);
    for (let i = 0; i < rest; i += 1) parts[order[i % order.length].index] += 1;
    return parts;
};

const sampleValue = (period: StatsPeriod, key: string, index: number) => {
    const rand = mulberry(hashOf(`total:${period}:${key}`));
    const trend = 1 + (index / SERIES_LENGTH[period]) * 0.35;
    const base = SOURCE_BASES.reduce((sum, value) => sum + value, 0) * PERIOD_SCALE[period];
    return Math.round(base * trend * (0.86 + rand() * 0.28) * (1 + 0.12 * Math.sin(index / 1.6)));
};

const indexOf = (period: StatsPeriod, key: string, now: Date) => seriesKeys(period, SERIES_LENGTH[period], now).indexOf(key);

export const sampleSignupSeries = (period: StatsPeriod, now: Date): SignupSeries => {
    const keys = seriesKeys(period, SERIES_LENGTH[period], now);
    const start = startOfPeriod(period, now);
    return {
        period,
        start: keyStart(period, keys[0]).toISOString(),
        end: shiftStart(period, start, 1).toISOString(),
        points: keys.map((key, index) => ({ key, value: sampleValue(period, key, index) })),
    };
};

export const sampleSignupTotal = (period: StatsPeriod, now: Date, date?: string): SignupTotal => {
    const start = startOfPeriod(period, date ? new Date(date) : now);
    const key = periodKey(period, start);
    return {
        period,
        start: start.toISOString(),
        end: shiftStart(period, start, 1).toISOString(),
        total: sampleValue(period, key, indexOf(period, key, now)),
    };
};
