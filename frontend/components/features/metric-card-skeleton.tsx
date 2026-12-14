import { Skeleton } from "@/components/ui/skeleton";
import { STATS_COPY } from "@/lib/stats/constants";
import { METRIC, METRIC_SKELETON, METRIC_SKELETON_PILLS } from "@/lib/ui/metric-card";

export function MetricCardSkeleton() {
    return (
        <div aria-busy="true" className={METRIC.card}>
            <div className={METRIC.head}>
                <div className={METRIC.lead}>
                    <h1 className={METRIC.title}>{STATS_COPY.title}</h1>
                    <Skeleton className={METRIC_SKELETON.headline} />
                    <Skeleton className={METRIC_SKELETON.meta} />
                </div>
                <Skeleton className={METRIC_SKELETON.tabs} />
            </div>
            <Skeleton className={METRIC_SKELETON.plot} />
            <div className={METRIC.footer}>
                {METRIC_SKELETON_PILLS.map((key) => (
                    <Skeleton className={METRIC_SKELETON.pill} key={key} />
                ))}
            </div>
            <p className={METRIC.note}>{STATS_COPY.sampleSplit}</p>
        </div>
    );
}
