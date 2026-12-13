import type { Metadata } from "next";
import { Suspense } from "react";
import { MetricCardSkeleton } from "@/components/features/metric-card-skeleton";
import { SignupStats } from "@/components/sections/signup-stats";
import { STATS_COPY, STATS_PERIOD_PARAM } from "@/lib/stats/constants";
import { parsePeriod } from "@/lib/stats/period";
import { STATS_FRAME, STATS_FRAME_OUTER } from "@/lib/ui/metric-card";

export const metadata: Metadata = { title: STATS_COPY.title, description: STATS_COPY.metaDescription };

type StatsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function StatsPage({ searchParams }: StatsPageProps) {
    const period = parsePeriod((await searchParams)[STATS_PERIOD_PARAM]);
    return (
        <div className={STATS_FRAME_OUTER}>
            <div className={STATS_FRAME}>
                <Suspense fallback={<MetricCardSkeleton />}>
                    <SignupStats period={period} />
                </Suspense>
            </div>
        </div>
    );
}
