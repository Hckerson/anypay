"use client";

import {
    BlockReady,
    BlockStateProvider,
    type BlockStateProps,
    getBlockState,
} from "@/components/patterns/block-state";
import {
    StatGroup,
    getStatPlaceholders,
} from "@/components/patterns/stat-group";
import { StatGroup2Cell } from "@/components/sections/analytics/stat-group-02/stat-group2-cell";
import { summarize } from "@/components/sections/analytics/stat-group-02/stat-group2-format";
import { Card, CardContent } from "@/components/ui/card";
import type { SparklineMetric } from "@/lib/types/analytics-sections";

export interface StatGroup2Props extends BlockStateProps {
    comparison?: string;
    description?: string;
    metrics?: SparklineMetric[];
    placeholders?: number;
    showPrevious?: boolean;
    title: string;
    versus?: string;
}

export const StatGroup2 = (props: StatGroup2Props) => {
    const {
        comparison = "the previous period",
        metrics = [],
        placeholders = 4,
        showPrevious = true,
        versus = "vs previous period",
        errorMessage,
        status,
        title,
    } = props;
    const { description = summarize(metrics, comparison) } = props;
    const shown: SparklineMetric[] =
        status === "loading"
            ? getStatPlaceholders(placeholders).map((metric) => ({
                  ...metric,
                  history: [],
              }))
            : metrics;

    return (
        <BlockStateProvider
            errorMessage={errorMessage}
            state={getBlockState(status, metrics)}
        >
            <Card>
                <CardContent>
                    <section className="@container flex flex-col gap-4">
                        <header className="flex flex-col gap-0.5">
                            <h2
                                aria-live="polite"
                                className="font-semibold tracking-tight"
                            >
                                {title}
                            </h2>
                            <BlockReady className="text-sm">
                                <p className="text-muted-foreground text-sm">
                                    {description}
                                </p>
                            </BlockReady>
                        </header>
                        <StatGroup className="grid-cols-2 gap-y-4 @5xl:grid-cols-4">
                            {shown.map((metric, index) => (
                                <StatGroup2Cell
                                    key={metric.key}
                                    index={index}
                                    metric={metric}
                                    showPrevious={showPrevious}
                                    versus={versus}
                                />
                            ))}
                        </StatGroup>
                    </section>
                </CardContent>
            </Card>
        </BlockStateProvider>
    );
};
