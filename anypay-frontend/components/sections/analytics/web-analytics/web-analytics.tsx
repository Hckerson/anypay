"use client";

import {
    BlockStateProvider,
    type BlockStateProps,
} from "@/components/patterns/block-state";
import type { DateRangePreset } from "@/components/patterns/dashboard-header";
import { buildAnalyticsData } from "@/components/sections/analytics/web-analytics/build-analytics-data";
import { exportTrafficCsv } from "@/components/sections/analytics/web-analytics/export-traffic-csv";
import { WebAnalyticsActivity } from "@/components/sections/analytics/web-analytics/web-analytics-activity";
import { WebAnalyticsGrid } from "@/components/sections/analytics/web-analytics/web-analytics-grid";
import { WebAnalyticsHeader } from "@/components/sections/analytics/web-analytics/web-analytics-header";
import { WebAnalyticsKpis } from "@/components/sections/analytics/web-analytics/web-analytics-kpis";
import { WebAnalyticsPlans } from "@/components/sections/analytics/web-analytics/web-analytics-plans";
import { DEFAULT_RANGE, QUERY_SETTLE_MS } from "@/lib/analytics/constants";
import type { WebAnalyticsData } from "@/lib/types/web-analytics";
import { useEffect, useState } from "react";

interface WebAnalyticsProps extends BlockStateProps {
    data: WebAnalyticsData;
    empty?: boolean;
    title: string;
}

interface Query {
    device: string | null;
    preset: DateRangePreset;
}

export function WebAnalytics(props: WebAnalyticsProps) {
    const { data, empty = false, errorMessage, status, title } = props;
    const [query, setQuery] = useState<Query>({
        device: null,
        preset: DEFAULT_RANGE,
    });
    const [displayedQuery, setDisplayedQuery] = useState(query);
    const [compare, setCompare] = useState(true);
    const busy = displayedQuery !== query;

    useEffect(() => {
        if (displayedQuery === query) return;
        const timer = setTimeout(
            () => setDisplayedQuery(query),
            QUERY_SETTLE_MS,
        );
        return () => clearTimeout(timer);
    }, [query, displayedQuery]);

    const update = (patch: Partial<Query>) =>
        setQuery((current) => ({ ...current, ...patch }));
    const view = buildAnalyticsData(
        displayedQuery.device,
        displayedQuery.preset,
        data,
    );
    const state = { empty, errorMessage, status };

    return (
        <BlockStateProvider
            errorMessage={errorMessage}
            state={status ?? (empty ? "empty" : undefined)}
        >
            <div className="@container flex w-full flex-col gap-(--gaps-xl)">
                <WebAnalyticsHeader
                    compare={compare}
                    device={query.device}
                    devices={data.devices.map((item) => item.name)}
                    exportDisabled={status !== undefined || empty}
                    now={data.activityNow}
                    onCompareChange={setCompare}
                    onDeviceChange={(device) => update({ device })}
                    onExport={() => exportTrafficCsv(view.traffic.data)}
                    onPresetChange={(preset) => update({ preset })}
                    preset={query.preset}
                    title={title}
                    today={data.today}
                    updatedAt={data.updatedAt}
                />
                <div className="flex flex-col gap-(--gaps-lg)">
                    <WebAnalyticsKpis
                        {...state}
                        compare={compare}
                        metrics={view.kpis}
                        preset={displayedQuery.preset}
                    />
                    <WebAnalyticsGrid
                        {...state}
                        busy={busy}
                        realtime={data.realtime}
                        view={view}
                    />
                    <div className="grid gap-(--gaps-lg) @4xl:grid-cols-3">
                        <WebAnalyticsPlans {...state} rows={data.plans} />
                        <WebAnalyticsActivity
                            {...state}
                            activities={data.activities}
                            now={data.activityNow}
                        />
                    </div>
                </div>
            </div>
        </BlockStateProvider>
    );
}
