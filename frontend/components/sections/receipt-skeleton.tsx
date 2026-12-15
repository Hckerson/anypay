import { Skeleton } from "@/components/ui/skeleton";
import { RECEIPT_COPY } from "@/lib/receipt/constants";
import { RECEIPT_SEAM_ROW, RECEIPT_SHEET } from "@/lib/ui/receipt";

const ROWS = [0, 1];

export function ReceiptSkeleton() {
    return (
        <div role="status" aria-busy="true" className={RECEIPT_SHEET}>
            <span className="sr-only">{RECEIPT_COPY.loading}</span>
            <div aria-hidden className="flex flex-col">
                <div className="flex min-h-23 items-start justify-between gap-3 sm:min-h-10">
                    <div className="flex flex-col gap-1">
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-4 w-56" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <div className={RECEIPT_SEAM_ROW}>
                    <div className="h-px bg-border" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-21" />
                    <Skeleton className="h-21" />
                </div>
                <div className="mt-4 flex flex-col gap-2">
                    {ROWS.map((row) => (
                        <Skeleton key={row} className="h-36 sm:h-16" />
                    ))}
                </div>
                <div className="mt-3 flex justify-end">
                    <Skeleton className="h-57 w-full sm:h-38 sm:w-64" />
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-border pt-4">
                    <Skeleton className="h-control-sm w-20 rounded-full" />
                    <Skeleton className="h-control-sm w-24 rounded-full" />
                </div>
            </div>
        </div>
    );
}
