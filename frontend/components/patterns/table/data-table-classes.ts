import type { DataTableAlign } from "@/lib/types/data-table";
import { cn } from "@/lib/utils/cn";

const OPEN_ITEM =
    "data-open:bg-muted/50 data-open:relative data-open:before:absolute data-open:before:inset-y-0 data-open:before:start-0 data-open:before:w-0.5 data-open:before:bg-foreground";

const OPEN_ROW =
    "data-open:bg-muted/50 data-open:[&>:first-child]:shadow-[inset_2px_0_0_var(--color-foreground)] rtl:data-open:[&>:first-child]:shadow-[inset_-2px_0_0_var(--color-foreground)]";

const ROW_HOST =
    "has-data-[slot=data-table-row-trigger]:not-data-highlighted:not-data-open:hover:bg-muted/50 has-data-[slot=data-table-row-trigger]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox],[role=radiogroup]):not([data-slot=data-table-row-trigger])]:relative has-data-[slot=data-table-row-trigger]:[&_:is(a,button,input,select,textarea,[role=checkbox],[role=radiogroup]):not([data-slot=data-table-row-trigger])]:z-10 transition-colors";

const ROW_TRIGGER =
    "focus-visible:after:ring-ring/50 block max-w-full cursor-pointer text-start font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-inset";

const EDGES =
    "first:ps-[var(--data-table-inset,0.75rem)] last:pe-[var(--data-table-inset,0.75rem)]";

const STICKY =
    "sticky start-0 z-10 bg-[var(--data-table-surface,var(--color-background))] transition-colors group-data-highlighted/data-table-row:bg-linear-to-r group-data-highlighted/data-table-row:from-muted/50 group-data-highlighted/data-table-row:to-muted/50 group-data-[state=selected]/data-table-row:bg-linear-to-r group-data-[state=selected]/data-table-row:from-muted/50 group-data-[state=selected]/data-table-row:to-muted/50 group-has-data-[slot=data-table-row-trigger]/data-table-row:group-hover/data-table-row:bg-linear-to-r group-has-data-[slot=data-table-row-trigger]/data-table-row:group-hover/data-table-row:from-muted/50 group-has-data-[slot=data-table-row-trigger]/data-table-row:group-hover/data-table-row:to-muted/50";

const ALIGN: Record<DataTableAlign, string> = {
    center: "text-center",
    end: "text-end",
    start: "text-start",
};

interface CellClassOptions {
    align?: DataTableAlign;
    primary?: boolean;
    truncate?: boolean;
}

function cellClassName({
    align = "start",
    primary = false,
    truncate = false,
}: CellClassOptions) {
    return cn(
        "h-[var(--data-table-cell-height,3rem)] px-3 py-[var(--data-table-cell-py,0.5rem)] align-middle",
        EDGES,
        ALIGN[align],
        align === "end" && "whitespace-nowrap tabular-nums",
        truncate && "w-full max-w-0 min-w-32 truncate",
        primary && "font-medium",
    );
}

export {
    ALIGN,
    EDGES,
    OPEN_ITEM,
    OPEN_ROW,
    ROW_HOST,
    ROW_TRIGGER,
    STICKY,
    cellClassName,
};
