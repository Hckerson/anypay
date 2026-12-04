"use client";

import {
    BlockStateProvider,
    type BlockStateProps,
    getBlockState,
} from "@/components/patterns/block-state";
import { KPIValue } from "@/components/patterns/kpi";
import {
    LiveBadge,
    LiveNumber,
    RollingBars,
} from "@/components/patterns/realtime";
import { Realtime1Pages } from "@/components/sections/analytics/realtime-01/realtime1-pages";
import { Card, CardContent } from "@/components/ui/card";
import type { ActivePage } from "@/lib/types/analytics-sections";

export interface Realtime1Props extends BlockStateProps {
    activeUsers?: number;
    description: string;
    pageViews?: number[];
    pages?: ActivePage[];
    title: string;
}

const noViews: number[] = [];
const noPages: ActivePage[] = [];

export const Realtime1 = (props: Realtime1Props) => {
    const {
        activeUsers: users = 0,
        description,
        pageViews: views = noViews,
        pages = noPages,
        errorMessage,
        status,
        title,
    } = props;
    const state = getBlockState(status, props.activeUsers);

    const perMinute = views.slice(-60).reduce((sum, value) => sum + value, 0);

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
                                <p className="text-muted-foreground text-sm">
                                    {description}
                                </p>
                            </div>
                            {!state && <LiveBadge />}
                        </header>
                        <div className="flex flex-col gap-3 border-t pt-4">
                            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                                <div className="flex flex-col gap-1">
                                    <span className="text-muted-foreground text-sm">
                                        Active users
                                    </span>
                                    {state ? (
                                        <KPIValue />
                                    ) : (
                                        <span className="text-4xl font-light tracking-tight">
                                            <LiveNumber value={users} />
                                        </span>
                                    )}
                                </div>
                                {state !== "error" && state !== "empty" && (
                                    <div className="flex flex-col items-end gap-1">
                                        <span className="text-muted-foreground text-sm">
                                            Page views, last minute
                                        </span>
                                        {state ? (
                                            <KPIValue className="text-2xl" />
                                        ) : (
                                            <span className="text-2xl font-light tracking-tight">
                                                <LiveNumber value={perMinute} />
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <RollingBars
                                    height={56}
                                    labels={views.map(
                                        (_, index) =>
                                            `${views.length - 1 - index}s ago`,
                                    )}
                                    values={views}
                                />
                                {!state && (
                                    <div
                                        aria-hidden
                                        className="text-muted-foreground flex justify-between text-xs"
                                    >
                                        <span>{views.length}s ago</span>
                                        <span>Now</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        {state !== "error" && state !== "empty" && (
                            <Realtime1Pages
                                loading={state === "loading"}
                                pages={pages}
                                ready={!state}
                            />
                        )}
                    </section>
                </CardContent>
            </Card>
        </BlockStateProvider>
    );
};
