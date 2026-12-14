"use client";

import { AnimatePresence, motion } from "motion/react";
import type { SignupPoint } from "@/lib/types/stats";
import { METRIC, METRIC_FADE, METRIC_INSTANT, metricSpring, seriesColor } from "@/lib/ui/metric-card";
import { cn } from "@/lib/utils/cn";

type MetricCardTipProps = {
    point: SignupPoint | null;
    left: number;
    flip: boolean;
    sources: readonly string[];
    visible: boolean[];
    fmt: Intl.NumberFormat;
    reduce: boolean;
};

export function MetricCardTip({ point, left, flip, sources, visible, fmt, reduce }: MetricCardTipProps) {
    const x = flip ? left - 12 : left + 12;
    return (
        <AnimatePresence>
            {point && (
                <motion.div
                    animate={{ opacity: 1, scale: 1, x }}
                    className={cn(METRIC.tip, flip && "-translate-x-full")}
                    exit={{ opacity: 0, scale: 0.96, transition: reduce ? METRIC_INSTANT : METRIC_FADE }}
                    initial={{ opacity: 0, scale: 0.96, x }}
                    style={{ originX: flip ? 1 : 0, originY: 0 }}
                    transition={metricSpring(reduce)}
                >
                    <div className={METRIC.tipTitle}>{point.label}</div>
                    <div className={METRIC.tipRows}>
                        {sources.map((name, i) =>
                            visible[i] ? (
                                <div className={METRIC.tipRow} key={name}>
                                    <span className={METRIC.swatch} style={{ background: seriesColor(i) }} />
                                    <span className={METRIC.tipName}>{name}</span>
                                    <span className={METRIC.tipValue}>{fmt.format(point.values[i] ?? 0)}</span>
                                </div>
                            ) : null,
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
