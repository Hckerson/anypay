"use client";

import { IconArrowRight } from "@tabler/icons-react";

import {
    BlockReady,
    BlockStateProvider,
    BlockStateRows,
    type BlockStateProps,
    getBlockState,
} from "@/components/patterns/block-state";
import {
    Leaderboard,
    LeaderboardBar,
    LeaderboardItem,
    LeaderboardLabel,
    LeaderboardValue,
} from "@/components/patterns/leaderboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber, formatPercent } from "@/lib/format";
import type { PageStat } from "@/lib/types/analytics-sections";

export interface Leaderboard1Props extends BlockStateProps {
    description?: string;
    labelHeader?: string;
    onViewAll?: () => void;
    pages?: PageStat[];
    title: string;
    valueHeader?: string;
    viewAllLabel?: string | null;
}

const summarize = (pages: PageStat[]) => {
    const total = pages.reduce((sum, page) => sum + page.visitors, 0);
    const [top] = pages;
    if (!top || total === 0) return "No visitors yet.";
    const visitors = `${formatNumber(total)} visitors across ${pages.length} ${pages.length === 1 ? "page" : "pages"}`;
    return `${visitors}, ${formatPercent(top.visitors / total, { maximumFractionDigits: 0 })} of them to ${top.path}.`;
};

export const Leaderboard1 = (props: Leaderboard1Props) => {
    const {
        labelHeader = "Page",
        onViewAll,
        pages = [],
        errorMessage,
        status,
        title,
        valueHeader = "Visitors",
        viewAllLabel = "View all",
    } = props;
    const { description = summarize(pages) } = props;
    const state = getBlockState(status, pages);
    const max = Math.max(...pages.map((page) => page.visitors), 1);

    return (
        <Card>
            <CardContent>
                <BlockStateProvider errorMessage={errorMessage} state={state}>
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
                            {viewAllLabel !== null && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={onViewAll}
                                >
                                    {viewAllLabel}
                                    <IconArrowRight data-icon="inline-end" />
                                </Button>
                            )}
                        </header>
                        <div className="flex flex-col gap-1.5 border-t pt-4">
                            <div className="text-muted-foreground flex justify-between px-2 text-xs">
                                <span>{labelHeader}</span>
                                <span>{valueHeader}</span>
                            </div>
                            <BlockStateRows rows={6} />
                            {!state && (
                                <Leaderboard>
                                    {pages.map((page, index) => (
                                        <LeaderboardItem key={page.path}>
                                            <LeaderboardBar
                                                className={
                                                    index === 0
                                                        ? "bg-chart-2/32"
                                                        : undefined
                                                }
                                                delay={index * 100}
                                                value={
                                                    (page.visitors / max) * 100
                                                }
                                            />
                                            <LeaderboardLabel className="truncate">
                                                {page.path}
                                            </LeaderboardLabel>
                                            <LeaderboardValue>
                                                {formatNumber(page.visitors)}
                                            </LeaderboardValue>
                                        </LeaderboardItem>
                                    ))}
                                </Leaderboard>
                            )}
                        </div>
                    </section>
                </BlockStateProvider>
            </CardContent>
        </Card>
    );
};
