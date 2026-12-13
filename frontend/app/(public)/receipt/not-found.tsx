import { BillNotice } from "@/components/sections/bill-notice";
import { HOME_ROUTE } from "@/lib/constants";
import { RECEIPT_COPY, RECEIPT_PAGE_CLASS } from "@/lib/receipt/constants";

export default function ReceiptNotFound() {
    return (
        <div className={RECEIPT_PAGE_CLASS}>
            <BillNotice title={RECEIPT_COPY.notFoundTitle} body={RECEIPT_COPY.notFoundBody} action={RECEIPT_COPY.notFoundAction} href={HOME_ROUTE} />
        </div>
    );
}
