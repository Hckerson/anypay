"use client";

import { BillNotice } from "@/components/sections/bill-notice";
import { RECEIPT_COPY, RECEIPT_PAGE_CLASS } from "@/lib/receipt/constants";

export default function ReceiptError({ unstable_retry: retry }: { error: Error; unstable_retry: () => void }) {
    return (
        <div className={RECEIPT_PAGE_CLASS}>
            <BillNotice title={RECEIPT_COPY.errorTitle} body={RECEIPT_COPY.errorBody} action={RECEIPT_COPY.tryAgain} onAction={retry} />
        </div>
    );
}
