import { CHART_X_TICKS, CHART_Y_TICKS } from "@/lib/preview/constants";
import type { Candle } from "@/lib/types/preview";

type Pt = [number, number];

const CANDLE_TOP = 2;
const CANDLE_SPAN = 72;
const PAD_SHARE = 0.08;
const VOLUME_SPAN = 18;
const BODY_INSET = 0.18;
const BODY_WIDTH = 0.64;
const MIN_BODY = 0.5;

export const smooth = (pts: Pt[]): string => {
    if (pts.length === 0) return "";
    let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
    for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] ?? pts[i];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2] ?? p2;
        d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(2)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(2)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(2)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
    return d;
};

export const project = (values: number[], w: number, h: number, pad: number): Pt[] => {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    return values.map((v, i) => [(i / Math.max(1, values.length - 1)) * w, pad + (1 - (v - min) / span) * (h - pad * 2)]);
};

export const sparkPath = (values: number[], w: number, h: number, pad: number): string =>
    values.length > 1 ? smooth(project(values, w, h, pad)) : "";

export const candleFrame = (candles: Candle[], last: number | null) => {
    const n = Math.max(candles.length, 1);
    const highs = candles.map((c) => c.h);
    const lows = candles.map((c) => c.l);
    const hi = Math.max(...highs, last ?? -Infinity);
    const lo = Math.min(...lows, last ?? Infinity);
    const pad = (hi - lo) * PAD_SHARE || hi * PAD_SHARE || 1;
    const top = hi + pad;
    const bot = lo - pad;
    const y = (v: number) => CANDLE_TOP + (1 - (v - bot) / (top - bot)) * CANDLE_SPAN;
    const slot = 100 / n;
    const first = candles[0];
    const end = candles[candles.length - 1];
    const rangeChange = first && end && first.o ? ((end.c - first.o) / first.o) * 100 : 0;
    const ticks = Array.from({ length: CHART_Y_TICKS }, (_, k) => bot + ((top - bot) * (CHART_Y_TICKS - 1 - k + 0.5)) / CHART_Y_TICKS);
    const xs = Array.from({ length: CHART_X_TICKS }, (_, k) => Math.round((k * (n - 1)) / (CHART_X_TICKS - 1)));
    const maxVolume = Math.max(...candles.map((c) => c.v), 0) || 1;
    return { n, y, slot, rangeChange, ticks, xs, maxVolume };
};

export const candleBody = (i: number, slot: number) => ({
    x: (i * slot + slot * BODY_INSET).toFixed(3),
    width: (slot * BODY_WIDTH).toFixed(3),
});

export const volumeHeight = (v: number, maxVolume: number): number => (v / maxVolume) * VOLUME_SPAN;

export const bodyHeight = (top: number, bottom: number): string => Math.max(MIN_BODY, bottom - top).toFixed(2);
