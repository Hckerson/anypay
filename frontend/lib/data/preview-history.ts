import type { HistoryRange, TokenHistoryResponseDto } from "@/lib/contract/schemas";

const SCALE = 12;
const SAMPLE_NOW_S = Date.UTC(2026, 11, 13, 12) / 1000;
const SOURCE = "CoinGecko API";

const PLAN: Record<HistoryRange, { n: number; stepS: number; vol: number }> = {
    "24H": { n: 48, stepS: 1_800, vol: 0.007 },
    "7D": { n: 42, stepS: 14_400, vol: 0.016 },
    "30D": { n: 30, stepS: 86_400, vol: 0.032 },
    "1Y": { n: 52, stepS: 604_800, vol: 0.075 },
};

const hash = (n: number): number => {
    let x = Math.imul(n + 1, 2654435761) >>> 0;
    x ^= x >>> 15;
    x = Math.imul(x, 2246822519) >>> 0;
    x ^= x >>> 13;
    return (x >>> 0) / 4294967296;
};

const seedOf = (s: string): number => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h % 100000;
};

const scaled = (n: number): string => BigInt(Math.max(1, Math.round(n * 10 ** SCALE))).toString();

export const sampleHistory = (
    mint: string,
    range: HistoryRange,
    priceUsdScaled: string,
    change24hBps: number | null,
): TokenHistoryResponseDto => {
    const { n, stepS, vol } = PLAN[range];
    const seed = seedOf(mint + range);
    const last = Number(BigInt(priceUsdScaled)) / 10 ** SCALE;
    const opens: number[] = [];
    const ends: number[] = [];
    let v = 100;
    for (let i = 0; i < n; i++) {
        opens.push(v);
        v *= 1 + (hash(seed + i * 7) - 0.47) * vol;
        ends.push(v);
    }
    const k = last / ends[n - 1];
    const candles = ends.map((end, i) => {
        const o = opens[i] * k;
        const c = end * k;
        return {
            t: SAMPLE_NOW_S - (n - 1 - i) * stepS,
            open: scaled(o),
            high: scaled(Math.max(o, c) * (1 + hash(seed + i * 13 + 5) * vol * 0.55)),
            low: scaled(Math.min(o, c) * (1 - hash(seed + i * 17 + 9) * vol * 0.55)),
            close: scaled(c),
            volumeUsdMicro: String(Math.round((0.25 + hash(seed + i * 19 + 3) * 0.55) * 1e12)),
        };
    });
    return {
        mint,
        range,
        candles,
        priceUsdScaled,
        change24hBps,
        priceScale: SCALE,
        fetchedAt: new Date(SAMPLE_NOW_S * 1000).toISOString(),
        source: SOURCE,
    };
};
