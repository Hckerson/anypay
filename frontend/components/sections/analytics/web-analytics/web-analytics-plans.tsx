"use client";

import type { BlockStateProps } from "@/components/patterns/block-state";
import { DataTable2 } from "@/components/sections/analytics/data-table-02";
import { Card, CardContent } from "@/components/ui/card";
import { PLANS_PERIOD, PLANS_TITLE } from "@/lib/analytics/constants";
import type { PlanSales } from "@/lib/types/web-analytics";

interface WebAnalyticsPlansProps extends BlockStateProps {
    empty: boolean;
    rows: PlanSales[];
}

export function WebAnalyticsPlans({
    empty,
    errorMessage,
    rows,
    status,
}: WebAnalyticsPlansProps) {
    return (
        <Card className="@4xl:col-span-2">
            <CardContent>
                <DataTable2
                    errorMessage={errorMessage}
                    period={PLANS_PERIOD}
                    rows={empty ? [] : rows}
                    status={status}
                    title={PLANS_TITLE}
                />
            </CardContent>
        </Card>
    );
}
