"use client";

import { Attribution } from "@/components/features/attribution";
import type { CSSProperties } from "react";
import { HbCandleTip } from "@/components/features/hb-candle-tip";
import { HbCandles } from "@/components/features/hb-candles";
import { HbChangePill } from "@/components/features/hb-change-pill";
import { HbCoin } from "@/components/features/hb-coin";
import { Button } from "@/components/ui/button";
import type { HistoryRange } from "@/lib/contract/schemas";
import { useCandleChart } from "@/lib/hooks/use-candle-chart";
import { ESTIMATED_VOLUME_RANGES, HISTORY_RANGES, PREVIEW_ANCHOR, RANGE_LABEL, RANGE_NAME } from "@/lib/preview/constants";
import { DASH_COPY } from "@/lib/preview/copy";
import { axisLabel, fmtPercent, fmtPrice } from "@/lib/preview/format";
import type { HoldingRow, PreviewSeed } from "@/lib/types/preview";
import { HB_CARD, HB_CARD_HEAD, HB_CARD_SUB, HB_ERROR, HB_NUM } from "@/lib/ui/hb-crypto";
import { HB_CHART, HB_PAIR, HB_PAIR_PRICE, HB_PAIR_VALUE, HB_PLOT, HB_SEG, HB_SEG_BTN, HB_XAX, HB_YAX, HB_YAX_LABEL, HB_YTAG } from "@/lib/ui/hb-crypto-data";
import { HB_CHART_FOOT } from "@/lib/ui/hb-crypto-table";
import { cn } from "@/lib/utils/cn";

type PreviewChartCardProps = {
    asset: HoldingRow;
    range: HistoryRange;
    onRange: (range: HistoryRange) => void;
    seed: PreviewSeed | null;
};

export function PreviewChartCard({ asset, range, onRange, seed }: PreviewChartCardProps) {
    const chart = useCandleChart(asset.option.mint, range, asset.price, seed);
    const { frame, candles, hover } = chart;
    const hc = hover === null ? null : candles[hover];
    const up = frame.rangeChange >= 0;
    return (
        <section id={PREVIEW_ANCHOR.chart} className={HB_CARD} style={{ "--d": 2 } as CSSProperties} aria-label={DASH_COPY.chart} aria-busy={chart.pending}>
            <div className={HB_CARD_HEAD}>
                <div className={HB_PAIR}>
                    <HbCoin symbol={asset.symbol} logoUrl={asset.option.logoUrl} identity={asset.identity} />
                    <div>
                        <div className={HB_PAIR_PRICE}>
                            <b className={cn(HB_PAIR_VALUE, HB_NUM)}>{fmtPrice(asset.price)}</b>
                            <HbChangePill value={candles.length ? frame.rangeChange : null} />
                        </div>
                        <p className={HB_CARD_SUB}>{DASH_COPY.pairSub(asset.name, RANGE_LABEL[range])}</p>
                    </div>
                </div>
                <div className={HB_SEG} role="group" aria-label={DASH_COPY.chartRange}>
                    {HISTORY_RANGES.map((k) => (
                        <button key={k} type="button" className={HB_SEG_BTN} aria-pressed={range === k} onClick={() => onRange(k)}>
                            {k}
                        </button>
                    ))}
                </div>
            </div>
            {chart.failed ? (
                <div className={HB_ERROR} role="alert">
                    {DASH_COPY.chartError}
                    <Button variant="outline" size="xs" onClick={chart.retry}>
                        {DASH_COPY.retry}
                    </Button>
                </div>
            ) : (
                <div className={cn(HB_CHART, chart.pending && "opacity-60")}>
                    <div
                        className={HB_PLOT}
                        role="img"
                        tabIndex={0}
                        aria-label={candles.length ? DASH_COPY.chartLabel(asset.name, candles.length, RANGE_NAME[range], up, fmtPercent(frame.rangeChange)) : DASH_COPY.chartEmpty}
                        onPointerMove={chart.moveTo}
                        onPointerLeave={chart.clear}
                        onKeyDown={chart.keyMove}
                        onBlur={chart.clear}
                    >
                        <HbCandles key={`${asset.option.mint}${range}`} candles={candles} frame={frame} hover={hover} last={candles.length ? asset.price : null} />
                        {hc && hover !== null ? <HbCandleTip candle={hc} index={hover} slot={frame.slot} range={range} /> : null}
                    </div>
                    <div className={cn(HB_YAX, HB_NUM)} aria-hidden>
                        {candles.length
                            ? frame.ticks.map((t, k) => (
                                  <span key={k} className={HB_YAX_LABEL} style={{ top: `${frame.y(t).toFixed(2)}%` }}>
                                      {fmtPrice(t, "")}
                                  </span>
                              ))
                            : null}
                        {candles.length ? (
                            <span className={HB_YTAG} style={{ top: `${frame.y(asset.price).toFixed(2)}%` }}>
                                {fmtPrice(asset.price, "")}
                            </span>
                        ) : null}
                    </div>
                    <div className={HB_XAX} aria-hidden>
                        {candles.length ? frame.xs.map((x) => <span key={x}>{axisLabel(range, candles[x]?.t ?? 0)}</span>) : <span>{DASH_COPY.chartEmpty}</span>}
                    </div>
                </div>
            )}
            <div className={HB_CHART_FOOT}>
                <p className="m-0 text-caption text-muted-foreground" aria-live="polite">
                    {ESTIMATED_VOLUME_RANGES.has(range) ? DASH_COPY.volumeEstimated : null}
                </p>
                <Attribution source="coingecko" />
            </div>
        </section>
    );
}
