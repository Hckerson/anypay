"use client";

import { ArrowDownRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { DevlRoll } from "@/components/ui/devl-roll";
import type { MetricCardState } from "@/lib/hooks/use-metric-card";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { percentOf } from "@/lib/stats/chart";
import { STATS_COPY } from "@/lib/stats/constants";
import { whenPhrase } from "@/lib/stats/period";
import type { StatsPeriod } from "@/lib/types/stats";
import { DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { METRIC, metricCaptionTransition } from "@/lib/ui/metric-card";
import { cn } from "@/lib/utils/cn";

type MetricCardHeadProps = { card: MetricCardState; period: StatsPeriod; children: ReactNode };

export function MetricCardHead({ card, period, children }: MetricCardHeadProps) {
    const reduce = usePrefersReducedMotion();
    const { base, caption, delta, fmt, focus, headline, scrubbing } = card;
    const up = delta >= 0;
    const percent = percentOf(delta);
    const statement = `${STATS_COPY.statement(fmt.format(headline), whenPhrase(period, focus.key))}, ${STATS_COPY.change(up, percent, base.label)}.`;

    return (
        <div className={METRIC.head}>
            <div className={METRIC.lead}>
                <h1 className={METRIC.title}>{STATS_COPY.title}</h1>
                <p className="sr-only">{statement}</p>
                <div aria-hidden="true" className="flex">
                    <DevlRoll className={METRIC.headline} instant={scrubbing} text={fmt.format(headline)} />
                </div>
                <div aria-hidden="true" className={METRIC.meta}>
                    <span className={cn(METRIC.chip, up ? METRIC.up : METRIC.down)}>
                        <HugeiconsIcon className={METRIC.chipIcon} icon={up ? ArrowUpRight01Icon : ArrowDownRight01Icon} strokeWidth={DEVL_ICON_STROKE} />
                        <DevlRoll instant={scrubbing} text={percent} />
                    </span>
                    <AnimatePresence initial={false} mode="popLayout">
                        <motion.span
                            animate={{ opacity: 1, y: 0 }}
                            className={METRIC.caption}
                            exit={{ opacity: 0, y: -4 }}
                            initial={{ opacity: 0, y: 4 }}
                            key={period}
                            transition={metricCaptionTransition(reduce || scrubbing)}
                        >
                            {caption}
                        </motion.span>
                    </AnimatePresence>
                </div>
            </div>
            {children}
        </div>
    );
}
