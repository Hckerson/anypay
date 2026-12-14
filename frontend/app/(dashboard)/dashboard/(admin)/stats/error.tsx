"use client";

import { UsersRegionError } from "@/components/features/users-region-error";
import { REQUEST_FAILED } from "@/lib/constants";
import { STATS_COPY } from "@/lib/stats/constants";
import { METRIC, STATS_FRAME, STATS_FRAME_OUTER } from "@/lib/ui/metric-card";

export default function StatsError({ unstable_retry: retry }: { error: Error; unstable_retry: () => void }) {
    return (
        <div className={STATS_FRAME_OUTER}>
            <div className={STATS_FRAME}>
                <div className={METRIC.errorFrame}>
                    <UsersRegionError title={STATS_COPY.errorTitle} message={REQUEST_FAILED} onRetry={retry} />
                </div>
            </div>
        </div>
    );
}
