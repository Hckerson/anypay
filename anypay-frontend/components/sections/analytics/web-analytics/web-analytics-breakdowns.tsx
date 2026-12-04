"use client";

import type { BlockStateProps } from "@/components/patterns/block-state";
import { Breakdown1 } from "@/components/sections/analytics/breakdown-01";
import { Flow1 } from "@/components/sections/analytics/flow-01";
import { Geo2 } from "@/components/sections/analytics/geo-02";
import { Leaderboard1 } from "@/components/sections/analytics/leaderboard-01";
import type { buildAnalyticsData } from "@/components/sections/analytics/web-analytics/build-analytics-data";
import {
    BROWSERS_TITLE,
    COUNTRIES_LIMIT,
    COUNTRIES_TITLE,
    COUNTRIES_UNIT,
    FLOW_DESCRIPTION,
    FLOW_OUTCOMES,
    FLOW_TITLE,
    TOP_PAGES_TITLE,
} from "@/lib/analytics/constants";
import { formatNumber } from "@/lib/format";

interface WebAnalyticsBreakdownsProps extends BlockStateProps {
    empty: boolean;
    view: ReturnType<typeof buildAnalyticsData>;
}

export function WebAnalyticsBreakdowns({
    empty,
    errorMessage,
    status,
    view,
}: WebAnalyticsBreakdownsProps) {
    return (
        <>
            <div className="grid @4xl:col-span-3">
                <Flow1
                    errorMessage={errorMessage}
                    status={status}
                    description={FLOW_DESCRIPTION}
                    goal={FLOW_OUTCOMES.signedUp.id}
                    links={empty ? [] : view.flow.links}
                    nodes={empty ? [] : view.flow.nodes}
                    title={FLOW_TITLE}
                />
            </div>
            <Leaderboard1
                errorMessage={errorMessage}
                status={status}
                description={status || empty ? "" : view.pagesSummary}
                pages={empty ? [] : view.pages}
                title={TOP_PAGES_TITLE}
            />
            <Geo2
                errorMessage={errorMessage}
                status={status}
                countries={empty ? [] : view.countries}
                limit={COUNTRIES_LIMIT}
                title={COUNTRIES_TITLE}
                unit={COUNTRIES_UNIT}
            />
            <Breakdown1
                errorMessage={errorMessage}
                status={status}
                description={status || empty ? "" : view.browserSummary}
                formatter={(value) => formatNumber(value)}
                segments={empty ? [] : view.browsers}
                title={BROWSERS_TITLE}
            />
        </>
    );
}
