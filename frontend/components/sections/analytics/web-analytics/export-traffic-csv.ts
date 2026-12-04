import { EXPORT_COLUMNS, EXPORT_FILENAME } from "@/lib/analytics/constants";

type TrafficRow = Record<keyof typeof EXPORT_COLUMNS, number | string>;

const cell = (value: number | string) =>
    `"${String(value).replace(/"/g, '""')}"`;

export function exportTrafficCsv(rows: TrafficRow[]) {
    const keys = Object.keys(EXPORT_COLUMNS) as (keyof typeof EXPORT_COLUMNS)[];
    const csv = [
        keys.map((key) => cell(EXPORT_COLUMNS[key])).join(","),
        ...rows.map((row) => keys.map((key) => cell(row[key])).join(",")),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = EXPORT_FILENAME;
    link.click();
    URL.revokeObjectURL(url);
}
