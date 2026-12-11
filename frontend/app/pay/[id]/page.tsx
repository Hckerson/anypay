import {
    dehydrate,
    HydrationBoundary,
    QueryClient,
} from "@tanstack/react-query";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckoutFlow } from "@/components/sections/pay/checkout-flow";
import { CheckoutSkeleton } from "@/components/sections/pay/checkout-skeleton";
import { MAIN_CONTENT_ID } from "@/lib/constants";
import { CHECKOUT_PAGE_CLASS } from "@/lib/pay/classes";
import { PAY_METADATA } from "@/lib/pay/pay-copy";
import { payKeys } from "@/lib/pay/query-keys";
import { findPublicInvoice } from "@/lib/pay/server";

export const metadata: Metadata = PAY_METADATA;

type PageProps = { params: Promise<{ id: string }> };

export default async function PayPage({ params }: PageProps) {
    const { id } = await params;
    const invoice = await findPublicInvoice(id);
    if (!invoice) notFound();

    const queryClient = new QueryClient();
    queryClient.setQueryData(payKeys.invoice(id), invoice);

    return (
        <main
            id={MAIN_CONTENT_ID}
            tabIndex={-1}
            className={CHECKOUT_PAGE_CLASS}
        >
            <HydrationBoundary state={dehydrate(queryClient)}>
                <Suspense fallback={<CheckoutSkeleton />}>
                    <CheckoutFlow id={id} network={invoice.network} />
                </Suspense>
            </HydrationBoundary>
        </main>
    );
}
