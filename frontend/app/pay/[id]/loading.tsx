import { CheckoutSkeleton } from "@/components/sections/pay/checkout-skeleton";
import { MAIN_CONTENT_ID } from "@/lib/constants";
import { CHECKOUT_PAGE_CLASS } from "@/lib/pay/classes";

export default function PayLoading() {
    return (
        <main
            id={MAIN_CONTENT_ID}
            tabIndex={-1}
            className={CHECKOUT_PAGE_CLASS}
        >
            <CheckoutSkeleton />
        </main>
    );
}
