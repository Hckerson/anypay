"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId } from "react";
import { CHART, chartGeometry } from "@/lib/stats/chart";
import type { SignupPoint, StatsPeriod } from "@/lib/types/stats";
import { METRIC, METRIC_FADE, METRIC_INSTANT, metricLineTransition, metricSpring, seriesColor } from "@/lib/ui/metric-card";

type MetricCardLinesProps = {
    width: number;
    points: SignupPoint[];
    sources: readonly string[];
    visible: boolean[];
    active: number | null;
    period: StatsPeriod;
    reduce: boolean;
    axisFmt: Intl.NumberFormat;
};

export function MetricCardLines({ width, points, sources, visible, active, period, reduce, axisFmt }: MetricCardLinesProps) {
    const uid = useId().replace(/:/g, "");
    const { plotH, xAt, yAt, paths, gridValues, xLabels } = chartGeometry(width, points, visible, sources.length);
    const spring = metricSpring(reduce);

    return (
        <svg aria-hidden="true" className="block overflow-visible" height={CHART.height} width={width}>
            <defs>
                {sources.map((name, i) => (
                    <linearGradient id={`${uid}-fill-${i}`} key={name} x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" style={{ stopColor: seriesColor(i), stopOpacity: 0.22 }} />
                        <stop offset="100%" style={{ stopColor: seriesColor(i), stopOpacity: 0 }} />
                    </linearGradient>
                ))}
            </defs>
            {gridValues.map((v) => (
                <motion.g animate={{ y: yAt(v), opacity: 1 }} initial={{ y: yAt(v), opacity: 0 }} key={v} transition={spring}>
                    <line className={METRIC.grid} strokeDasharray={v === 0 ? undefined : "2 4"} x1={CHART.axis} x2={width} y1={0} y2={0} />
                    <text className={METRIC.tick} dominantBaseline="middle" x={0} y={0}>
                        {axisFmt.format(v)}
                    </text>
                </motion.g>
            ))}
            {xLabels.map((i, k) => (
                <text
                    className={METRIC.xTick}
                    key={`${period}-${i}`}
                    textAnchor={k === 0 ? "start" : k === xLabels.length - 1 ? "end" : "middle"}
                    x={xAt(i)}
                    y={CHART.height - 4}
                >
                    {points[i].label}
                </text>
            ))}
            {sources.map((name, i) => (
                <motion.path
                    animate={{ d: paths[i].area, opacity: visible[i] && i === 0 ? 1 : 0 }}
                    d={paths[i].area}
                    fill={`url(#${uid}-fill-${i})`}
                    initial={false}
                    key={`area-${name}`}
                    transition={spring}
                />
            ))}
            {sources.map((name, i) => (
                <motion.path
                    animate={{ d: paths[i].line, opacity: visible[i] ? 1 : 0, pathLength: 1 }}
                    d={paths[i].line}
                    fill="none"
                    initial={{ pathLength: 0 }}
                    key={`line-${name}`}
                    stroke={seriesColor(i)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={i === 0 ? 2 : 1.5}
                    transition={metricLineTransition(reduce)}
                />
            ))}
            <AnimatePresence>
                {active !== null && (
                    <motion.g animate={{ opacity: 1 }} exit={{ opacity: 0 }} initial={{ opacity: 0 }} transition={reduce ? METRIC_INSTANT : METRIC_FADE}>
                        <motion.line
                            animate={{ x1: xAt(active), x2: xAt(active) }}
                            className={METRIC.crosshair}
                            initial={false}
                            strokeDasharray="3 3"
                            transition={spring}
                            x1={xAt(active)}
                            x2={xAt(active)}
                            y1={CHART.padTop - 4}
                            y2={CHART.padTop + plotH}
                        />
                        {sources.map((name, i) =>
                            visible[i] ? (
                                <motion.circle
                                    animate={{ cx: xAt(active), cy: yAt(points[active].values[i] ?? 0) }}
                                    className={METRIC.dot}
                                    cx={xAt(active)}
                                    cy={yAt(points[active].values[i] ?? 0)}
                                    fill={seriesColor(i)}
                                    initial={false}
                                    key={name}
                                    r={4}
                                    strokeWidth={2}
                                    transition={spring}
                                />
                            ) : null,
                        )}
                    </motion.g>
                )}
            </AnimatePresence>
        </svg>
    );
}
