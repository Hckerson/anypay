import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutLive } from "@/components/sections/checkout-live";
import { CHECKOUT_BAND, CHECKOUT_FRAME } from "@/lib/ui/checkout-page";
import { TOKEN_PARAM } from "@/lib/pay/constants";
import { PAY_METADATA } from "@/lib/pay/pay-copy";
import { checkoutNow, findPublicInvoice, loadPaymentDetails, loadPaymentStatus, loadShareLinks } from "@/lib/pay/server";

type CheckoutPageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = {
    title: PAY_METADATA.title,
    description: PAY_METADATA.description,
    robots: { index: false, follow: false },
};

export default async function CheckoutPage({ params, searchParams }: CheckoutPageProps) {
    const [{ id }, query] = await Promise.all([params, searchParams]);
    const [invoice, status, links, details] = await Promise.all([
        findPublicInvoice(id),
        loadPaymentStatus(id),
        loadShareLinks(id),
        loadPaymentDetails(id),
    ]);
    if (!invoice) notFound();
    const mint = query[TOKEN_PARAM];
    return (
        <div className={CHECKOUT_FRAME}>
            <div aria-hidden="true" className={CHECKOUT_BAND} />
            <h1 className="sr-only">{PAY_METADATA.title}</h1>
            <CheckoutLive
                invoice={invoice}
                status={status}
                links={links}
                details={details}
                now={checkoutNow(id)}
                initialMint={typeof mint === "string" ? mint : null}
            />
        </div>
    );
}
