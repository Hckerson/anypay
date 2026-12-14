"use client";

import { BillNotice } from "@/components/sections/bill-notice";
import { CHECKOUT_FRAME } from "@/lib/ui/checkout-page";
import { BILL_ERROR, BILL_ERROR_RETRY } from "@/lib/pay/pay-copy";

export default function BillError({ unstable_retry: retry }: { error: Error; unstable_retry: () => void }) {
    return (
        <div className={CHECKOUT_FRAME}>
            <BillNotice title={BILL_ERROR.title} body={BILL_ERROR.body} action={BILL_ERROR_RETRY} onAction={retry} />
        </div>
    );
}
