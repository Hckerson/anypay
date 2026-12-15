import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LoadRetry } from "@/components/sections/load-retry";
import { RECEIPT_COPY, RECEIPT_PAGE_CLASS } from "@/lib/receipt/constants";
import { findReceipt } from "@/lib/receipt/server";

type ReceiptLayoutProps = {
    children: ReactNode;
    params: Promise<{ id: string }>;
};

export default async function ReceiptLayout({ children, params }: ReceiptLayoutProps) {
    const receipt = await findReceipt((await params).id);
    if (receipt.state === "missing") notFound();
    if (receipt.state === "failed") {
        return <LoadRetry className={RECEIPT_PAGE_CLASS} title={RECEIPT_COPY.errorTitle} body={RECEIPT_COPY.errorBody} action={RECEIPT_COPY.tryAgain} />;
    }
    return children;
}
