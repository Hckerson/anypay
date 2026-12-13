import { HugeiconsIcon } from "@hugeicons/react";
import { DASH_COPY } from "@/lib/preview/copy";
import type { HoldingSort, HoldingSortKey } from "@/lib/types/preview";
import { HB_ICON } from "@/lib/ui/hb-crypto-icons";
import { HB_SORT_BTN, HB_SORT_ICON, HB_TH } from "@/lib/ui/hb-crypto-table";
import { cn } from "@/lib/utils/cn";

type HbSortHeaderProps = { label: string; column: HoldingSortKey; sort: HoldingSort; onSort: (key: HoldingSortKey) => void; className?: string };

export function HbSortHeader({ label, column, sort, onSort, className }: HbSortHeaderProps) {
    const active = sort?.key === column;
    const direction = active ? (sort.desc ? "descending" : "ascending") : undefined;
    return (
        <th scope="col" className={cn(HB_TH, className)} aria-sort={direction}>
            <button type="button" className={HB_SORT_BTN} onClick={() => onSort(column)} title={DASH_COPY.sortBy(label)}>
                {label}
                <HugeiconsIcon
                    icon={active ? (sort.desc ? HB_ICON.sortd : HB_ICON.sortu) : HB_ICON.sort}
                    strokeWidth={2}
                    className={HB_SORT_ICON}
                    aria-hidden
                />
            </button>
        </th>
    );
}
