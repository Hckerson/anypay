"use client";

import {
    BlockReady,
    BlockStateProvider,
    BlockStateRows,
    type BlockStateProps,
    getBlockState,
} from "@/components/patterns/block-state";
import {
    BreakdownBar,
    type BreakdownSegment,
    BreakdownTable,
    formatShare,
    getTotal,
} from "@/components/patterns/breakdown";
import { KPIValue } from "@/components/patterns/kpi";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

export interface Breakdown1Props extends BlockStateProps {
    description: string;
    formatter?: (value: number) => string;
    segments?: BreakdownSegment[];
    title: string;
}

export const Breakdown1 = (props: Breakdown1Props) => {
    const {
        description,
        formatter = (value) => formatNumber(value),
        segments = [],
        errorMessage,
        status,
        title,
    } = props;
    const state = getBlockState(status, segments);
    const total = getTotal(segments);
    const largest = segments.reduce<BreakdownSegment | undefined>(
        (best, segment) =>
            best && best.value >= segment.value ? best : segment,
        undefined,
    );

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
                        <div className="flex flex-col gap-1 border-t pt-4">
                            <KPIValue value={total} format={formatter} />
                            <BlockReady className="text-sm">
                                {largest && total > 0 && (
                                    <p className="text-muted-foreground text-sm">
                                        <span className="text-foreground font-medium">
                                            {largest.label}
                                        </span>{" "}
                                        is {formatShare(largest.value, total)}{" "}
                                        of the total.
                                    </p>
                                )}
                            </BlockReady>
                        </div>
                        <BreakdownBar segments={segments} />
                        {state === "loading" && <BlockStateRows rows={4} />}
                        {!state && (
                            <BreakdownTable
                                caption={`${title}: ${description}`}
                                format={formatter}
                                segments={segments}
                            />
                        )}
                    </section>
                </CardContent>
            </Card>
        </BlockStateProvider>
    );
};
