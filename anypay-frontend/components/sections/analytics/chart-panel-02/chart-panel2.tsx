"use client";

import { useState } from "react";

import type { BlockStateProps } from "@/components/patterns/block-state";
import {
    StatChangeContent,
    type StatMetric,
    formatStatValue,
} from "@/components/patterns/stat-group";
import { ChartPanel2Chart } from "@/components/sections/analytics/chart-panel-02/chart-panel2-chart";
import { ChartPanel2Header } from "@/components/sections/analytics/chart-panel-02/chart-panel2-header";
import { ChartPanel2Placeholder } from "@/components/sections/analytics/chart-panel-02/chart-panel2-placeholder";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SeriesPoint } from "@/lib/types/analytics-sections";

export interface ChartPanel2Props extends BlockStateProps {
    comparison?: string;
    data?: SeriesPoint[];
    description: string;
    metrics?: StatMetric[];
    placeholders?: number;
    title: string;
}

export const ChartPanel2 = (props: ChartPanel2Props) => {
    const {
        comparison = "the previous period",
        data = [],
        description,
        metrics = [],
        placeholders = 3,
        errorMessage,
        status,
        title,
    } = props;
    const [active, setActive] = useState<string>();
    const empty = metrics.length === 0 || data.length === 0;
    const state = status ?? (empty ? "empty" : undefined);

    if (state) {
        return (
            <ChartPanel2Placeholder
                description={description}
                errorMessage={errorMessage}
                placeholders={placeholders}
                state={state}
                title={title}
            />
        );
    }

    return (
        <Card>
            <CardContent>
                <section className="@container flex flex-col gap-4">
                    <ChartPanel2Header
                        description={description}
                        title={title}
                    />
                    <Tabs
                        value={active ?? metrics[0]?.key}
                        onValueChange={(value) => setActive(String(value))}
                        className="gap-0"
                    >
                        <TabsList
                            aria-label={`${title} metrics`}
                            variant="line"
                            className="grid h-auto w-full grid-cols-2 items-stretch gap-x-6 gap-y-3 rounded-none border-t p-0 group-data-horizontal/tabs:h-auto @xl:grid-cols-3"
                        >
                            {metrics.map((metric) => (
                                <TabsTrigger
                                    key={metric.key}
                                    value={metric.key}
                                    className="h-auto min-w-0 flex-col items-start justify-start gap-1 rounded-none px-0 pt-3 pb-3 text-left font-normal whitespace-normal"
                                >
                                    <span className="text-muted-foreground text-sm">
                                        {metric.label}
                                    </span>
                                    <span className="text-3xl font-light tracking-tight whitespace-nowrap tabular-nums @2xl:text-4xl">
                                        {formatStatValue(metric)}
                                    </span>
                                    <StatChangeContent
                                        className="text-xs"
                                        comparison={comparison}
                                        metric={metric}
                                        variant="short"
                                    />
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        {metrics.map((metric) => (
                            <ChartPanel2Chart
                                key={metric.key}
                                data={data}
                                metric={metric}
                                title={title}
                            />
                        ))}
                    </Tabs>
                </section>
            </CardContent>
        </Card>
    );
};
