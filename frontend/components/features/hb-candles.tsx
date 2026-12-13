import { bodyHeight, candleBody, type candleFrame, volumeHeight } from "@/lib/preview/chart";
import type { Candle } from "@/lib/types/preview";
import {
    HB_CANDLE,
    HB_CANDLE_TONE,
    HB_GRID_LINE,
    HB_LAST,
    HB_PLOT_SVG,
    HB_VOLUME,
    HB_VOLUME_TONE,
} from "@/lib/ui/hb-crypto-data";
import { cn } from "@/lib/utils/cn";

type HbCandlesProps = {
    candles: Candle[];
    frame: ReturnType<typeof candleFrame>;
    hover: number | null;
    last: number | null;
};

export function HbCandles({ candles, frame, hover, last }: HbCandlesProps) {
    const { y, slot, ticks, maxVolume } = frame;
    return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className={HB_PLOT_SVG}>
            {ticks.map((t, k) => (
                <line key={k} className={HB_GRID_LINE} x1="0" x2="100" y1={y(t).toFixed(2)} y2={y(t).toFixed(2)} strokeWidth="1" />
            ))}
            {candles.map((c, i) => {
                const vh = volumeHeight(c.v, maxVolume);
                const dir = c.c >= c.o ? "up" : "down";
                return (
                    <rect
                        key={`v${c.t}`}
                        className={cn(HB_VOLUME, HB_VOLUME_TONE[dir])}
                        {...candleBody(i, slot)}
                        y={(100 - vh).toFixed(2)}
                        height={vh.toFixed(2)}
                        style={{ animationDelay: `${i * 10}ms` }}
                    />
                );
            })}
            {candles.map((c, i) => {
                const x = (i * slot + slot / 2).toFixed(3);
                const top = y(Math.max(c.o, c.c));
                const bottom = y(Math.min(c.o, c.c));
                const dir = c.c >= c.o ? "up" : "down";
                return (
                    <g key={c.t} className={cn(HB_CANDLE, HB_CANDLE_TONE[dir])} data-hot={hover === i} style={{ animationDelay: `${i * 12}ms` }}>
                        <line x1={x} x2={x} y1={y(c.h).toFixed(2)} y2={y(c.l).toFixed(2)} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                        <rect {...candleBody(i, slot)} y={top.toFixed(2)} height={bodyHeight(top, bottom)} rx="0.15" strokeWidth="0" />
                    </g>
                );
            })}
            {last !== null ? <line className={HB_LAST} x1="0" x2="100" y1={y(last).toFixed(2)} y2={y(last).toFixed(2)} strokeWidth="1" /> : null}
        </svg>
    );
}
