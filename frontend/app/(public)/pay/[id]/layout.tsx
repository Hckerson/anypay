import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { WalletProvider } from "@/components/providers/wallet-provider";
import { findPublicInvoice } from "@/lib/pay/server";

type PayLayoutProps = {
    children: ReactNode;
    params: Promise<{ id: string }>;
};

export default async function PayLayout({ children, params }: PayLayoutProps) {
    const invoice = await findPublicInvoice((await params).id);
    if (!invoice) notFound();
    return <WalletProvider network={invoice.network}>{children}</WalletProvider>;
}
