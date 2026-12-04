"use client";

import { IconArrowRight } from "@tabler/icons-react";
import { useId } from "react";

import { groupActivityByDay } from "@/components/patterns/activity-feed";
import {
    BlockReady,
    BlockStateProvider,
    BlockStateRows,
    type BlockStateProps,
    getBlockState,
} from "@/components/patterns/block-state";
import { ActivityFeed1Day } from "@/components/sections/analytics/activity-feed-01/activity-feed1-day";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Activity } from "@/lib/types/analytics-sections";

export interface ActivityFeed1Props extends BlockStateProps {
    activities?: Activity[];
    description?: string;
    now: Date;
    onViewAll?: () => void;
    title: string;
    timeZone?: string;
}

const summarize = (activities: Activity[], days: number) => {
    if (activities.length === 0) return "Nothing has happened yet.";
    const people = new Set(activities.map((activity) => activity.actor.name))
        .size;
    const updates = `${activities.length} ${activities.length === 1 ? "update" : "updates"}`;
    const from = `${people} ${people === 1 ? "person" : "people"}`;
    return `${updates} from ${from} over the last ${days === 1 ? "day" : `${days} days`}.`;
};

export const ActivityFeed1 = (props: ActivityFeed1Props) => {
    const {
        activities = [],
        now,
        onViewAll,
        errorMessage,
        status,
        timeZone = "UTC",
        title,
    } = props;
    const id = useId();
    const days = groupActivityByDay(activities, now, timeZone);
    const { description = summarize(activities, days.length) } = props;
    const state = getBlockState(status, activities);

    return (
        <BlockStateProvider errorMessage={errorMessage} state={state}>
            <Card>
                <CardContent>
                    <section className="@container flex flex-col gap-4">
                        <header className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 flex-col gap-0.5">
                                <h2 className="font-semibold tracking-tight">
                                    {title}
                                </h2>
                                <BlockReady className="text-sm">
                                    <p className="text-muted-foreground text-sm">
                                        {description}
                                    </p>
                                </BlockReady>
                            </div>
                            {onViewAll && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={onViewAll}
                                >
                                    View all
                                    <IconArrowRight data-icon="inline-end" />
                                </Button>
                            )}
                        </header>
                        {state && (
                            <div className="border-t">
                                <BlockStateRows rows={6} />
                            </div>
                        )}
                        {!state &&
                            days.map((day) => (
                                <ActivityFeed1Day
                                    key={day.key}
                                    day={day}
                                    headingId={`${id}-${day.key}`}
                                    now={now}
                                    timeZone={timeZone}
                                />
                            ))}
                    </section>
                </CardContent>
            </Card>
        </BlockStateProvider>
    );
};
