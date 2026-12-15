import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutLive } from "@/components/sections/checkout-live";
import { LoadRetry } from "@/components/sections/load-retry";
import { formatFiat } from "@/lib/money";
import { CHECKOUT_BAND, CHECKOUT_FRAME } from "@/lib/ui/checkout-page";
import { TOKEN_PARAM } from "@/lib/pay/constants";
import { BILL_ERROR, BILL_ERROR_RETRY, BILL_NOT_FOUND, PAY_METADATA, payTitle } from "@/lib/pay/pay-copy";
import { checkoutNow, findPublicInvoice, loadPaymentDetails, loadPaymentStatus, loadShareLinks } from "@/lib/pay/server";

type CheckoutPageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const TITLE_OF = { missing: BILL_NOT_FOUND.title, failed: BILL_ERROR.title } as const;

export async function generateMetadata({ params }: Pick<CheckoutPageProps, "params">): Promise<Metadata> {
    const invoice = await findPublicInvoice((await params).id);
    return {
        title: invoice.state === "found" ? payTitle(formatFiat(invoice.data.fiatMinor, invoice.data.fiatCurrency)) : TITLE_OF[invoice.state],
        description: PAY_METADATA.description,
        robots: { index: false, follow: false },
    };
}

export default async function CheckoutPage({ params, searchParams }: CheckoutPageProps) {
    const [{ id }, query] = await Promise.all([params, searchParams]);
    const [invoice, status, links, details] = await Promise.all([
        findPublicInvoice(id),
        loadPaymentStatus(id),
        loadShareLinks(id),
        loadPaymentDetails(id),
    ]);
    if (invoice.state === "missing") notFound();
    if (invoice.state === "failed") {
        return <LoadRetry className={CHECKOUT_FRAME} title={BILL_ERROR.title} body={BILL_ERROR.body} action={BILL_ERROR_RETRY} />;
    }
    const mint = query[TOKEN_PARAM];
    return (
        <div className={CHECKOUT_FRAME}>
            <div aria-hidden="true" className={CHECKOUT_BAND} />
            <h1 className="sr-only">{PAY_METADATA.title}</h1>
            <CheckoutLive
                invoice={invoice.data}
                status={status}
                links={links}
                details={details}
                now={checkoutNow(id)}
                initialMint={typeof mint === "string" ? mint : null}
            />
        </div>
    );
}
