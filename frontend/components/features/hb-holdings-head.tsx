import { HbSortHeader } from "@/components/features/hb-sort-header";
import { DASH_COPY } from "@/lib/preview/copy";
import type { HoldingSort, HoldingSortKey } from "@/lib/types/preview";
import { HB_HIDE } from "@/lib/ui/hb-crypto";
import { HB_TH, HB_TH_START } from "@/lib/ui/hb-crypto-table";
import { cn } from "@/lib/utils/cn";

type HbHoldingsHeadProps = { sort: HoldingSort; onSort: (key: HoldingSortKey) => void };

const C = DASH_COPY.columns;

export function HbHoldingsHead({ sort, onSort }: HbHoldingsHeadProps) {
    return (
        <thead>
            <tr>
                <th scope="col" className={HB_TH}>
                    {C.asset}
                </th>
                <th scope="col" className={cn(HB_TH, HB_TH_START)}>
                    {C.safety}
                </th>
                <HbSortHeader label={C.price} column="price" sort={sort} onSort={onSort} className={HB_HIDE.xs} />
                <HbSortHeader label={C.change} column="change" sort={sort} onSort={onSort} className={HB_HIDE.xs} />
                <th scope="col" className={cn(HB_TH, HB_HIDE.sm)}>
                    {C.balance}
                </th>
                <HbSortHeader label={C.value} column="value" sort={sort} onSort={onSort} />
                <th scope="col" className={cn(HB_TH, HB_HIDE.md)}>
                    {C.allocation}
                </th>
                <th scope="col" className={cn(HB_TH, HB_HIDE.sm)}>
                    {C.week}
                </th>
            </tr>
        </thead>
    );
}
