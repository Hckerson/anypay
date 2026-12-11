import { ReceiptSkeleton } from "@/components/sections/receipt/receipt-skeleton";
import { MAIN_CONTENT_ID } from "@/lib/constants";
import { RECEIPT_PAGE_CLASS } from "@/lib/receipt/constants";

export default function ReceiptLoading() {
    return (
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className={RECEIPT_PAGE_CLASS}>
            <ReceiptSkeleton />
        </main>
    );
}
