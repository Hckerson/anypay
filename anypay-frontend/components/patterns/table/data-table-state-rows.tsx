"use client";

import {
    BlockStateText,
    SkeletonText,
    useBlockState,
} from "@/components/patterns/block-state";
import { DataTableCell } from "./data-table-cell";
import { DataTableInView } from "./data-table-in-view";
import { DataTableRow } from "./data-table-row";

interface DataTableStateRowsProps {
    colSpan: number;
    columns?: ("start" | "end")[];
    detail?: boolean;
    emptyMessage?: string;
    rows?: number;
}

function DataTableStateRows({
    colSpan,
    columns,
    detail = false,
    emptyMessage,
    rows = 5,
}: DataTableStateRowsProps) {
    const state = useBlockState();
    if (!state) return null;

    if (state !== "loading") {
        return (
            <DataTableRow>
                <DataTableCell colSpan={colSpan}>
                    <DataTableInView>
                        <BlockStateText emptyMessage={emptyMessage} />
                    </DataTableInView>
                </DataTableCell>
            </DataTableRow>
        );
    }

    if (columns) {
        return Array.from({ length: rows }, (_, index) => (
            <DataTableRow key={index} aria-hidden={index > 0 || undefined}>
                {columns.map((align, column) =>
                    column === 0 ? (
                        <DataTableCell key={column}>
                            <span className="flex flex-col">
                                {index === 0 && (
                                    <span className="sr-only">Loading</span>
                                )}
                                <span className="text-sm">
                                    <SkeletonText className="w-32" />
                                </span>
                                {detail && (
                                    <span className="text-xs">
                                        <SkeletonText className="w-24" />
                                    </span>
                                )}
                            </span>
                        </DataTableCell>
                    ) : (
                        <DataTableCell key={column} align={align}>
                            <SkeletonText className="w-14" />
                        </DataTableCell>
                    ),
                )}
            </DataTableRow>
        ));
    }

    return Array.from({ length: rows }, (_, index) => (
        <DataTableRow key={index} aria-hidden={index > 0 || undefined}>
            <DataTableCell colSpan={colSpan}>
                <span className="flex w-full items-center gap-4">
                    {index === 0 && <span className="sr-only">Loading</span>}
                    <SkeletonText className="w-1/4" />
                    <SkeletonText className="ms-auto w-16" />
                    <SkeletonText className="w-16" />
                </span>
            </DataTableCell>
        </DataTableRow>
    ));
}

export { DataTableStateRows };
export type { DataTableStateRowsProps };
