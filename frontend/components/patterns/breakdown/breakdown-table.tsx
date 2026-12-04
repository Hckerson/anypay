import {
    DataTable,
    DataTableBody,
    DataTableCell,
    DataTableHead,
    DataTableHeader,
    DataTableRow,
    DataTableRowHead,
} from "@/components/patterns/table";
import { formatNumber } from "@/lib/format";
import type { BreakdownSegment } from "@/lib/types/breakdown";
import { formatShare, getTotal } from "./breakdown-math";
import { BreakdownKey } from "./breakdown-key";

interface BreakdownTableProps {
    caption: string;
    format?: (value: number) => string;
    highlightIndex?: number | null;
    labels?: [string, string, string];
    segments: BreakdownSegment[];
}

function BreakdownTable({
    caption,
    format = (value) => formatNumber(value),
    highlightIndex = null,
    labels = ["Category", "Value", "Share"],
    segments,
}: BreakdownTableProps) {
    const total = getTotal(segments);

    return (
        <DataTable density="compact" caption={caption}>
            <DataTableHeader className="sr-only">
                <DataTableRow>
                    <DataTableHead>{labels[0]}</DataTableHead>
                    <DataTableHead align="end">{labels[1]}</DataTableHead>
                    <DataTableHead align="end">{labels[2]}</DataTableHead>
                </DataTableRow>
            </DataTableHeader>
            <DataTableBody>
                {segments.map((segment, index) => (
                    <DataTableRow
                        key={segment.label}
                        highlighted={highlightIndex === index}
                    >
                        <DataTableRowHead>
                            <span className="flex items-center gap-2">
                                <BreakdownKey color={segment.color} />
                                {segment.label}
                            </span>
                        </DataTableRowHead>
                        <DataTableCell align="end">
                            {format(segment.value)}
                        </DataTableCell>
                        <DataTableCell
                            align="end"
                            className="text-muted-foreground w-16"
                        >
                            {formatShare(segment.value, total)}
                        </DataTableCell>
                    </DataTableRow>
                ))}
            </DataTableBody>
        </DataTable>
    );
}

export { BreakdownTable };
export type { BreakdownTableProps };
