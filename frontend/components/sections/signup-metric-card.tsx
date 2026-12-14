"use client";

import { MetricCardHead } from "@/components/features/metric-card-head";
import { MetricCardLegend } from "@/components/features/metric-card-legend";
import { MetricCardPlot } from "@/components/features/metric-card-plot";
import { MetricCardTable } from "@/components/features/metric-card-table";
import { MetricPeriodSwitch } from "@/components/features/metric-period-switch";
import { useMetricCard } from "@/lib/hooks/use-metric-card";
import { useStatsPeriod } from "@/lib/hooks/use-stats-period";
import { STATS_COPY } from "@/lib/stats/constants";
import type { SignupStats } from "@/lib/types/stats";
import { METRIC } from "@/lib/ui/metric-card";

export function SignupMetricCard({ stats }: { stats: SignupStats }) {
    const card = useMetricCard(stats);
    const { period, pending, choose } = useStatsPeriod(stats.period);

    return (
        <div aria-busy={pending} className={METRIC.card}>
            <MetricCardHead card={card} period={stats.period}>
                <MetricPeriodSwitch
                    period={period}
                    onChange={(value) => {
                        card.reset();
                        choose(value);
                    }}
                />
            </MetricCardHead>
            {card.table ? <MetricCardTable fmt={card.fmt} stats={stats} /> : <MetricCardPlot card={card} pending={pending} stats={stats} />}
            <MetricCardLegend card={card} sources={stats.sources} />
            <p className={METRIC.note}>{STATS_COPY.sampleSplit}</p>
        </div>
    );
}
