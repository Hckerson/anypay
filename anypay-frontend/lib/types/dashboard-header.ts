export type DateRangePreset = "24h" | "today" | "7d" | "30d" | "90d";

export interface DateRange {
    end: Date;
    start: Date;
}

export interface Filter {
    field: string;
    value: string;
}

export interface FilterField {
    field: string;
    values: string[];
}

export interface ExportFormat {
    label: string;
    value: string;
}
