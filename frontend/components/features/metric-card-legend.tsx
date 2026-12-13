"use client";

import { motion } from "motion/react";
import type { MetricCardState } from "@/lib/hooks/use-metric-card";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { STATS_COPY } from "@/lib/stats/constants";
import { METRIC, METRIC_DOT_SPRING, METRIC_INSTANT, METRIC_PILL, seriesColor } from "@/lib/ui/metric-card";
import { cn } from "@/lib/utils/cn";

type MetricCardLegendProps = { card: MetricCardState; sources: readonly string[] };

export function MetricCardLegend({ card, sources }: MetricCardLegendProps) {
    const reduce = usePrefersReducedMotion();
    return (
        <div className={METRIC.footer}>
            {sources.map((name, i) => (
                <button
                    aria-pressed={card.visible[i]}
                    className={cn(METRIC_PILL, !card.visible[i] && METRIC.pillOff)}
                    key={name}
                    onClick={() => card.toggle(i)}
                    type="button"
                >
                    <motion.span
                        animate={{ scale: card.visible[i] ? 1 : 0.5, opacity: card.visible[i] ? 1 : 0.5 }}
                        className={METRIC.swatch}
                        style={{ background: seriesColor(i) }}
                        transition={reduce ? METRIC_INSTANT : METRIC_DOT_SPRING}
                    />
                    {name}
                </button>
            ))}
            <button
                aria-pressed={card.table}
                className={cn(METRIC_PILL, METRIC.tableToggle)}
                onClick={() => card.setTable(!card.table)}
                type="button"
            >
                {STATS_COPY.showTable}
            </button>
        </div>
    );
}
