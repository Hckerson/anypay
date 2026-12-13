import { ReceiptSkeleton } from "@/components/sections/receipt-skeleton";
import { RECEIPT_PAGE_CLASS } from "@/lib/receipt/constants";

export default function ReceiptLoading() {
    return (
        <div className={RECEIPT_PAGE_CLASS}>
            <ReceiptSkeleton />
        </div>
    );
}
