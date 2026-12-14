import { notFound } from "next/navigation";
import { SignupMetricCard } from "@/components/sections/signup-metric-card";
import { getSignupStats } from "@/lib/dashboard/stats";
import type { StatsPeriod } from "@/lib/types/stats";

const FORBIDDEN = 403;

export async function SignupStats({ period }: { period: StatsPeriod }) {
    const stats = await getSignupStats(period);
    if (!stats.ok && stats.status === FORBIDDEN) notFound();
    if (!stats.ok) throw new Error(stats.message);
    return <SignupMetricCard stats={stats.data} />;
}
