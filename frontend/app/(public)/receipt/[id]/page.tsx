import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReceiptSheet } from "@/components/sections/receipt-sheet";
import { RECEIPT_METADATA, RECEIPT_PAGE_CLASS } from "@/lib/receipt/constants";
import { findReceipt, findReceiptInvoice } from "@/lib/receipt/server";
import { receiptSheetOf } from "@/lib/receipt/sheet";

type ReceiptPageProps = { params: Promise<{ id: string }> };

export const metadata: Metadata = { ...RECEIPT_METADATA };

export default async function ReceiptPage({ params }: ReceiptPageProps) {
    const { id } = await params;
    const [receipt, invoice] = await Promise.all([findReceipt(id), findReceiptInvoice(id).catch(() => null)]);
    if (!receipt) notFound();
    return (
        <div className={RECEIPT_PAGE_CLASS}>
            <ReceiptSheet sheet={receiptSheetOf(receipt, invoice)} />
        </div>
    );
}
