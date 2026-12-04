"use client";

import {
    BlockStateProvider,
    type BlockStateProps,
    getBlockState,
} from "@/components/patterns/block-state";
import { ChartPanelTable } from "@/components/patterns/chart-panel";
import {
    FlowChart,
    type FlowLink,
    type FlowNode,
} from "@/components/patterns/flow";
import { getFlow1Stats } from "@/components/sections/analytics/flow-01/flow1-stats";
import { Flow1Summary } from "@/components/sections/analytics/flow-01/flow1-summary";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

export interface Flow1Props extends BlockStateProps {
    description: string;
    links?: FlowLink[];
    nodes?: FlowNode[];
    goal: string;
    title: string;
    unit?: string;
}

export const Flow1 = (props: Flow1Props) => {
    const {
        description,
        goal,
        links = [],
        nodes = [],
        errorMessage,
        status,
        title,
        unit = "sessions",
    } = props;
    const state = getBlockState(status, links);
    const labels = new Map(nodes.map((node) => [node.id, node.label]));

    return (
        <BlockStateProvider errorMessage={errorMessage} state={state}>
            <Card>
                <CardContent>
                    <section className="@container flex flex-col gap-4">
                        <header className="flex flex-col gap-0.5">
                            <h2 className="font-semibold tracking-tight">
                                {title}
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                {description}
                            </p>
                        </header>
                        <Flow1Summary
                            state={state}
                            stats={getFlow1Stats(nodes, links, goal)}
                            unit={unit}
                        />
                        <FlowChart
                            emphasis={goal}
                            height={300}
                            label={title}
                            links={links}
                            minWidth="36rem"
                            nodes={nodes}
                        />
                        <ChartPanelTable
                            caption={`${title}: ${description}`}
                            columns={[
                                { key: "source", label: "From" },
                                { key: "target", label: "To" },
                                {
                                    key: "value",
                                    label:
                                        unit.charAt(0).toUpperCase() +
                                        unit.slice(1),
                                },
                            ]}
                            rows={links.map((link) => ({
                                source: labels.get(link.source) ?? link.source,
                                target: labels.get(link.target) ?? link.target,
                                value: formatNumber(link.value),
                            }))}
                        />
                    </section>
                </CardContent>
            </Card>
        </BlockStateProvider>
    );
};
