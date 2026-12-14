import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { findReceipt } from "@/lib/receipt/server";

type ReceiptLayoutProps = {
    children: ReactNode;
    params: Promise<{ id: string }>;
};

export default async function ReceiptLayout({ children, params }: ReceiptLayoutProps) {
    if (!(await findReceipt((await params).id))) notFound();
    return children;
}
