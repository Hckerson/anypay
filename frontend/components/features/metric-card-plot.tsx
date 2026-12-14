"use client";

import { useId, useMemo, useRef } from "react";
import { MetricCardLines } from "@/components/features/metric-card-lines";
import { MetricCardTip } from "@/components/features/metric-card-tip";
import { useElementWidth } from "@/lib/hooks/use-element-width";
import type { MetricCardState } from "@/lib/hooks/use-metric-card";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { CHART } from "@/lib/stats/chart";
import { STATS_COPY, STATS_LOCALE } from "@/lib/stats/constants";
import { trendSummary } from "@/lib/stats/summary";
import type { SignupStats } from "@/lib/types/stats";
import { METRIC } from "@/lib/ui/metric-card";
import { cn } from "@/lib/utils/cn";

const AXIS_FORMAT: Intl.NumberFormatOptions = { notation: "compact", maximumFractionDigits: 1 };

type MetricCardPlotProps = { card: MetricCardState; stats: SignupStats; pending: boolean };

export function MetricCardPlot({ card, stats, pending }: MetricCardPlotProps) {
    const reduce = usePrefersReducedMotion();
    const summaryId = useId();
    const wrapRef = useRef<HTMLDivElement>(null);
    const width = useElementWidth(wrapRef, CHART.minWidth);
    const axisFmt = useMemo(() => new Intl.NumberFormat(STATS_LOCALE, AXIS_FORMAT), []);
    const { points, sources, period } = stats;
    const { active, visible, fmt } = card;
    const n = points.length;
    const plotW = (width ?? CHART.minWidth) - CHART.axis;
    const tipLeft = active === null ? 0 : CHART.axis + (n === 1 ? plotW / 2 : (active / (n - 1)) * plotW);
    const flip = width !== null && tipLeft > width * 0.58;

    return (
        <div
            aria-describedby={summaryId}
            aria-label={STATS_COPY.chartLabel(STATS_COPY.title)}
            className={cn(METRIC.plot, pending && METRIC.pending)}
            onBlur={card.onBlur}
            onKeyDown={card.onKeyDown}
            onPointerLeave={card.onPointerLeave}
            onPointerMove={(event) => card.onPointerMove(event, plotW)}
            ref={wrapRef}
            role="application"
            tabIndex={0}
        >
            {width !== null && (
                <MetricCardLines
                    active={active}
                    axisFmt={axisFmt}
                    period={period}
                    points={points}
                    reduce={reduce}
                    sources={sources}
                    visible={visible}
                    width={width}
                />
            )}
            {card.allZero && <p className={METRIC.zero}>{STATS_COPY.allZero[period]}</p>}
            <MetricCardTip
                flip={flip}
                fmt={fmt}
                left={tipLeft}
                point={active === null ? null : points[active]}
                reduce={reduce}
                sources={sources}
                visible={visible}
            />
            <span className="sr-only" id={summaryId}>
                {trendSummary(stats, fmt)}
            </span>
            <span aria-live="polite" className="sr-only">
                {card.announce}
            </span>
        </div>
    );
}
