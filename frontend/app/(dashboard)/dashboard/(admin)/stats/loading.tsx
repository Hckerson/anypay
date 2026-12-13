import { MetricCardSkeleton } from "@/components/features/metric-card-skeleton";
import { STATS_FRAME, STATS_FRAME_OUTER } from "@/lib/ui/metric-card";

export default function StatsLoading() {
    return (
        <div className={STATS_FRAME_OUTER}>
            <div className={STATS_FRAME}>
                <MetricCardSkeleton />
            </div>
        </div>
    );
}
