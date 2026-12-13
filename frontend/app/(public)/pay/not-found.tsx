import { BillNotice } from "@/components/sections/bill-notice";
import { HOME_ROUTE } from "@/lib/constants";
import { CHECKOUT_FRAME } from "@/lib/ui/checkout-page";
import { BILL_NOT_FOUND } from "@/lib/pay/pay-copy";

export default function BillNotFound() {
    return (
        <div className={CHECKOUT_FRAME}>
            <BillNotice title={BILL_NOT_FOUND.title} body={BILL_NOT_FOUND.body} action={BILL_NOT_FOUND.action} href={HOME_ROUTE} />
        </div>
    );
}
