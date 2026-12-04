"use client";

import { useBlockState } from "@/components/patterns/block-state";
import {
    DataTable,
    DataTableBody,
    DataTableCell,
    DataTableHead,
    DataTableHeader,
    DataTableRow,
    DataTableRowHead,
} from "@/components/patterns/table";
import type { ChartPanelTableColumn } from "@/lib/types/chart";

interface ChartPanelTableProps<T extends object> {
    caption: string;
    columns: ChartPanelTableColumn[];
    rows: T[];
}

function ChartPanelTable<T extends object>({
    caption,
    columns,
    rows,
}: ChartPanelTableProps<T>) {
    const state = useBlockState();
    if (state) return null;

    return (
        <div className="sr-only">
            <DataTable caption={caption} scroll={false}>
                <DataTableHeader>
                    <DataTableRow>
                        {columns.map((column) => (
                            <DataTableHead key={column.key}>
                                {column.label}
                            </DataTableHead>
                        ))}
                    </DataTableRow>
                </DataTableHeader>
                <DataTableBody>
                    {rows.map((row, rowIndex) => (
                        <DataTableRow key={rowIndex}>
                            {columns.map((column, columnIndex) => {
                                const value = (row as Record<string, unknown>)[
                                    column.key
                                ];
                                const content =
                                    column.format && typeof value === "number"
                                        ? column.format(value)
                                        : String(value);
                                return columnIndex === 0 ? (
                                    <DataTableRowHead key={column.key}>
                                        {content}
                                    </DataTableRowHead>
                                ) : (
                                    <DataTableCell key={column.key}>
                                        {content}
                                    </DataTableCell>
                                );
                            })}
                        </DataTableRow>
                    ))}
                </DataTableBody>
            </DataTable>
        </div>
    );
}

export { ChartPanelTable };
export type { ChartPanelTableProps };
