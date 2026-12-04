"use client";

import type { BlockStateProps } from "@/components/patterns/block-state";
import { ActivityFeed1 } from "@/components/sections/analytics/activity-feed-01";
import { ACTIVITY_PREVIEW, ACTIVITY_TITLE } from "@/lib/analytics/constants";
import type { Activity } from "@/lib/types/analytics-sections";
import { useState } from "react";

interface WebAnalyticsActivityProps extends BlockStateProps {
    activities: Activity[];
    empty: boolean;
    now: Date;
}

export function WebAnalyticsActivity({
    activities,
    empty,
    errorMessage,
    now,
    status,
}: WebAnalyticsActivityProps) {
    const [expanded, setExpanded] = useState(false);
    const hidden = !expanded && activities.length > ACTIVITY_PREVIEW;

    return (
        <ActivityFeed1
            activities={
                empty
                    ? []
                    : hidden
                      ? activities.slice(0, ACTIVITY_PREVIEW)
                      : activities
            }
            errorMessage={errorMessage}
            now={now}
            onViewAll={hidden && !empty ? () => setExpanded(true) : undefined}
            status={status}
            title={ACTIVITY_TITLE}
        />
    );
}
