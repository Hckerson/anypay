import { ReceiptDue } from "@/components/features/receipt-due";
import { RECEIPT_COPY } from "@/lib/receipt/constants";
import type { ReceiptTotals as Totals } from "@/lib/receipt/sheet";
import { RECEIPT_TOTAL_RULE } from "@/lib/ui/receipt";
import { cn } from "@/lib/utils/cn";

const TERM = "text-muted-foreground print:text-print-secondary";
const VALUE = "text-end tabular-nums";

export function ReceiptTotals({ totals }: { totals: Totals }) {
    return (
        <dl className="grid w-64 grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
            <dt className={TERM}>{RECEIPT_COPY.bill}</dt>
            <dd className={VALUE}>{totals.bill}</dd>
            <dt className={TERM}>{RECEIPT_COPY.rate}</dt>
            <dd className={VALUE}>{totals.rate}</dd>
            <dt className={TERM}>{RECEIPT_COPY.usdcTarget}</dt>
            <dd className={VALUE}>{totals.target}</dd>
            <dt className={TERM}>{RECEIPT_COPY.received}</dt>
            <dd className={VALUE}>{totals.received}</dd>
            {totals.overpaid ? (
                <>
                    <dt className={TERM}>{RECEIPT_COPY.overpaid}</dt>
                    <dd className={VALUE}>{totals.overpaid}</dd>
                </>
            ) : null}
            {totals.verifiedAt ? (
                <>
                    <dt className={TERM}>{RECEIPT_COPY.verifiedAt}</dt>
                    <dd className={VALUE}>
                        <time dateTime={totals.verifiedAt.iso}>{totals.verifiedAt.text}</time>
                    </dd>
                </>
            ) : null}
            <dt className={cn(RECEIPT_TOTAL_RULE, "text-base font-medium")}>{RECEIPT_COPY.leftToPay}</dt>
            <dd className={cn(RECEIPT_TOTAL_RULE, "text-end text-base font-semibold")}>
                <ReceiptDue minor={totals.dueMinor} />
            </dd>
        </dl>
    );
}
