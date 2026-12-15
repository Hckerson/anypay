import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoadRetry } from "@/components/sections/load-retry";
import { ReceiptSheet } from "@/components/sections/receipt-sheet";
import { formatFiat } from "@/lib/money";
import { foundOrNull } from "@/lib/public-read";
import { RECEIPT_COPY, RECEIPT_METADATA, RECEIPT_PAGE_CLASS, receiptTitle } from "@/lib/receipt/constants";
import { findReceipt, findReceiptInvoice } from "@/lib/receipt/server";
import { receiptSheetOf } from "@/lib/receipt/sheet";

type ReceiptPageProps = { params: Promise<{ id: string }> };

const TITLE_OF = { missing: RECEIPT_COPY.notFoundTitle, failed: RECEIPT_COPY.errorTitle } as const;

export async function generateMetadata({ params }: ReceiptPageProps): Promise<Metadata> {
    const receipt = await findReceipt((await params).id);
    return {
        ...RECEIPT_METADATA,
        title: receipt.state === "found" ? receiptTitle(formatFiat(receipt.data.fiatMinor, receipt.data.fiatCurrency)) : TITLE_OF[receipt.state],
    };
}

export default async function ReceiptPage({ params }: ReceiptPageProps) {
    const { id } = await params;
    const [receipt, invoice] = await Promise.all([findReceipt(id), findReceiptInvoice(id)]);
    if (receipt.state === "missing") notFound();
    if (receipt.state === "failed") {
        return <LoadRetry className={RECEIPT_PAGE_CLASS} title={RECEIPT_COPY.errorTitle} body={RECEIPT_COPY.errorBody} action={RECEIPT_COPY.tryAgain} />;
    }
    return (
        <div className={RECEIPT_PAGE_CLASS}>
            <ReceiptSheet sheet={receiptSheetOf(receipt.data, foundOrNull(invoice))} />
        </div>
    );
}
