"use client";

import {
    BlockReady,
    BlockStateProvider,
    BlockStateRows,
    type BlockStateProps,
    getBlockState,
} from "@/components/patterns/block-state";
import { Geo2Rows } from "@/components/sections/analytics/geo-02/geo2-rows";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber, formatPercent } from "@/lib/format";

interface CountryRow {
    code: string;
    name: string;
    value: number;
}

export interface Geo2Props extends BlockStateProps {
    countries?: CountryRow[];
    description?: string;
    formatter?: (value: number) => string;
    limit?: number;
    otherLabel?: string | null;
    title: string;
    total?: number;
    unit?: string;
}

export const Geo2 = (props: Geo2Props) => {
    const {
        countries = [],
        formatter = (value: number) => formatNumber(value),
        limit = 8,
        otherLabel = "Other countries",
        errorMessage,
        status,
        title,
        unit = "sessions",
    } = props;
    const sorted = [...countries].sort((a, b) => b.value - a.value);
    const total =
        props.total ??
        countries.reduce((sum, country) => sum + country.value, 0);
    const shown = sorted.slice(0, limit);
    const other =
        otherLabel === null
            ? 0
            : total - shown.reduce((sum, country) => sum + country.value, 0);
    const [first] = sorted;
    const {
        description = first
            ? `${first.name} sent ${formatPercent(total > 0 ? first.value / total : 0, { maximumFractionDigits: 0 })} of ${formatter(total)} ${unit}.`
            : undefined,
    } = props;

    const rows = [
        ...shown.map((country) => ({ ...country, key: country.code })),
        ...(other > 0
            ? [
                  {
                      code: undefined,
                      key: "other",
                      name: otherLabel,
                      value: other,
                  },
              ]
            : []),
    ];

    return (
        <BlockStateProvider
            errorMessage={errorMessage}
            state={getBlockState(status, countries)}
        >
            <Card>
                <CardContent>
                    <section className="@container flex flex-col gap-4">
                        <header className="flex flex-col gap-0.5">
                            <h2 className="font-semibold tracking-tight">
                                {title}
                            </h2>
                            <BlockReady className="text-sm">
                                {description && (
                                    <p className="text-muted-foreground text-sm">
                                        {description}
                                    </p>
                                )}
                            </BlockReady>
                        </header>
                        <div className="flex flex-col gap-1.5 border-t pt-4">
                            <div className="text-muted-foreground flex justify-between px-2 text-xs">
                                <span>Country</span>
                                <span className="capitalize">{unit}</span>
                            </div>
                            <BlockStateRows rows={9} />
                            {!status && rows.length > 0 && (
                                <Geo2Rows
                                    formatter={formatter}
                                    largest={Math.max(
                                        shown[0]?.value ?? 0,
                                        other,
                                    )}
                                    rows={rows}
                                    total={total}
                                />
                            )}
                        </div>
                    </section>
                </CardContent>
            </Card>
        </BlockStateProvider>
    );
};
