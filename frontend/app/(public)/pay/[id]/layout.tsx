import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { WalletProvider } from "@/components/providers/wallet-provider";
import { LoadRetry } from "@/components/sections/load-retry";
import { BILL_ERROR, BILL_ERROR_RETRY } from "@/lib/pay/pay-copy";
import { findPublicInvoice } from "@/lib/pay/server";
import { CHECKOUT_FRAME } from "@/lib/ui/checkout-page";

type PayLayoutProps = {
    children: ReactNode;
    params: Promise<{ id: string }>;
};

export default async function PayLayout({ children, params }: PayLayoutProps) {
    const invoice = await findPublicInvoice((await params).id);
    if (invoice.state === "missing") notFound();
    if (invoice.state === "failed") {
        return <LoadRetry className={CHECKOUT_FRAME} title={BILL_ERROR.title} body={BILL_ERROR.body} action={BILL_ERROR_RETRY} />;
    }
    return <WalletProvider network={invoice.data.network}>{children}</WalletProvider>;
}
