"use client";

import {
    BlockBusy,
    type BlockStateProps,
} from "@/components/patterns/block-state";
import { ChartPanel2 } from "@/components/sections/analytics/chart-panel-02";
import { Realtime1 } from "@/components/sections/analytics/realtime-01";
import type { buildAnalyticsData } from "@/components/sections/analytics/web-analytics/build-analytics-data";
import { WebAnalyticsBreakdowns } from "@/components/sections/analytics/web-analytics/web-analytics-breakdowns";
import {
    BREAKDOWNS_BUSY,
    REALTIME_DESCRIPTION,
    REALTIME_TITLE,
    TRAFFIC_BUSY,
    TRAFFIC_TITLE,
} from "@/lib/analytics/constants";
import type { WebAnalyticsData } from "@/lib/types/web-analytics";

interface WebAnalyticsGridProps extends BlockStateProps {
    busy: boolean;
    empty: boolean;
    realtime: WebAnalyticsData["realtime"];
    view: ReturnType<typeof buildAnalyticsData>;
}

export function WebAnalyticsGrid({
    busy,
    empty,
    errorMessage,
    realtime,
    status,
    view,
}: WebAnalyticsGridProps) {
    return (
        <div className="grid gap-(--gaps-lg) @4xl:grid-cols-3">
            <BlockBusy
                busy={busy}
                label={TRAFFIC_BUSY}
                className="grid @4xl:col-span-2"
            >
                <ChartPanel2
                    errorMessage={errorMessage}
                    status={status}
                    data={empty ? [] : view.traffic.data}
                    description={status || empty ? "" : view.traffic.summary}
                    metrics={empty ? [] : view.traffic.metrics}
                    title={TRAFFIC_TITLE}
                />
            </BlockBusy>
            <Realtime1
                errorMessage={errorMessage}
                status={status}
                activeUsers={empty ? undefined : realtime.activeUsers}
                description={REALTIME_DESCRIPTION}
                pageViews={empty ? [] : realtime.pageViews}
                pages={empty ? [] : realtime.pages}
                title={REALTIME_TITLE}
            />
            <BlockBusy
                busy={busy}
                label={BREAKDOWNS_BUSY}
                className="grid gap-(--gaps-lg) @4xl:col-span-3 @4xl:grid-cols-3"
            >
                <WebAnalyticsBreakdowns
                    empty={empty}
                    errorMessage={errorMessage}
                    status={status}
                    view={view}
                />
            </BlockBusy>
        </div>
    );
}
