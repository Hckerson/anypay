import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReceiptLegs } from "@/components/sections/receipt/receipt-legs";
import { ReceiptPending } from "@/components/sections/receipt/receipt-pending";
import { ReceiptProof } from "@/components/sections/receipt/receipt-proof";
import { ReceiptSummary } from "@/components/sections/receipt/receipt-summary";
import { MAIN_CONTENT_ID } from "@/lib/constants";
import { INVOICE_STATUS } from "@/lib/pay/constants";
import { RECEIPT_METADATA, RECEIPT_PAGE_CLASS } from "@/lib/receipt/constants";
import { findReceipt, findReceiptInvoice } from "@/lib/receipt/server";

export const metadata: Metadata = RECEIPT_METADATA;

type PageProps = { params: Promise<{ id: string }> };

export default async function ReceiptPage({ params }: PageProps) {
    const { id } = await params;
    const [receipt, invoice] = await Promise.all([
        findReceipt(id),
        findReceiptInvoice(id),
    ]);
    if (!receipt || !invoice) notFound();

    const verifiedAt =
        receipt.status === INVOICE_STATUS.PAID ? receipt.verifiedAt : null;

    return (
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className={RECEIPT_PAGE_CLASS}>
            {verifiedAt ? (
                <>
                    <ReceiptSummary
                        receipt={receipt}
                        invoice={invoice}
                        verifiedAt={verifiedAt}
                    />
                    <ReceiptLegs legs={receipt.payments} network={receipt.network} />
                    <ReceiptProof />
                </>
            ) : (
                <>
                    <ReceiptPending
                        receipt={receipt}
                        checkoutPath={invoice.checkoutPath}
                    />
                    <ReceiptLegs legs={receipt.payments} network={receipt.network} />
                </>
            )}
        </main>
    );
}
