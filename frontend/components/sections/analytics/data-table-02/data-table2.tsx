"use client";

import {
    BlockReady,
    BlockStateProvider,
    type BlockStateProps,
    getBlockState,
} from "@/components/patterns/block-state";
import {
    DataTable,
    DataTableBar,
    DataTableBody,
    DataTableCell,
    DataTableHead,
    DataTableHeader,
    DataTableRow,
    DataTableStateRows,
} from "@/components/patterns/table";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";

interface ProductRow {
    category: string;
    name: string;
    revenue: number;
    units: number;
}

export interface DataTable2Props extends BlockStateProps {
    description?: string;
    period?: string;
    rows?: ProductRow[];
    title: string;
}

const share = (value: number, total: number) =>
    formatPercent(total > 0 ? value / total : 0, { maximumFractionDigits: 0 });

export const DataTable2 = (props: DataTable2Props) => {
    const { period, rows = [], errorMessage, status, title } = props;
    const sorted = [...rows].sort((a, b) => b.revenue - a.revenue);
    const total = rows.reduce((sum, row) => sum + row.revenue, 0);
    const top = sorted[0];
    const {
        description = top
            ? `${formatCurrency(total)} from ${rows.length} products${period ? ` ${period}` : ""}; ${top.name} brings in ${share(top.revenue, total)}.`
            : `No sales${period ? ` ${period}` : ""}.`,
    } = props;

    return (
        <BlockStateProvider
            errorMessage={errorMessage}
            state={getBlockState(status, rows)}
        >
            <section className="@container/data-table flex flex-col gap-4">
                <header className="flex flex-col gap-0.5">
                    <h2 className="font-semibold tracking-tight">{title}</h2>
                    <BlockReady className="text-sm">
                        <p className="text-muted-foreground text-sm">
                            {description}
                        </p>
                    </BlockReady>
                </header>
                <DataTable caption={`${title}: ${description}`}>
                    <DataTableHeader>
                        <DataTableRow>
                            <DataTableHead>Product</DataTableHead>
                            <DataTableHead align="end">Units</DataTableHead>
                            <DataTableHead className="w-2/5">
                                Revenue
                            </DataTableHead>
                            <DataTableHead align="end">Share</DataTableHead>
                        </DataTableRow>
                    </DataTableHeader>
                    <DataTableBody>
                        <DataTableStateRows colSpan={4} rows={6} />
                        {!status &&
                            sorted.map((row) => (
                                <DataTableRow key={row.name}>
                                    <DataTableCell primary>
                                        <span className="block">
                                            {row.name}
                                        </span>
                                        <span className="text-muted-foreground block text-xs font-normal">
                                            {row.category}
                                        </span>
                                    </DataTableCell>
                                    <DataTableCell align="end">
                                        {formatNumber(row.units)}
                                    </DataTableCell>
                                    <DataTableCell>
                                        <span className="flex w-full items-center gap-3">
                                            <DataTableBar
                                                max={top?.revenue ?? 0}
                                                value={row.revenue}
                                            />
                                            <span className="w-16 shrink-0 text-right tabular-nums">
                                                {formatCurrency(row.revenue)}
                                            </span>
                                        </span>
                                    </DataTableCell>
                                    <DataTableCell
                                        align="end"
                                        className="text-muted-foreground"
                                    >
                                        {share(row.revenue, total)}
                                    </DataTableCell>
                                </DataTableRow>
                            ))}
                    </DataTableBody>
                </DataTable>
            </section>
        </BlockStateProvider>
    );
};
