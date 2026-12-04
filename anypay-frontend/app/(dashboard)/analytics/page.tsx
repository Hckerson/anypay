import type { Metadata } from "next";
import { WebAnalytics } from "@/components/sections/analytics/web-analytics";
import { ANALYTICS_TITLE } from "@/lib/analytics/constants";
import { loadWebAnalytics } from "@/lib/analytics/load-web-analytics";

export const metadata: Metadata = { title: ANALYTICS_TITLE };

export default async function AnalyticsPage() {
    const data = await loadWebAnalytics();

    return (
        <div className="mx-auto w-full max-w-7xl">
            <WebAnalytics data={data} title={ANALYTICS_TITLE} />
        </div>
    );
}
