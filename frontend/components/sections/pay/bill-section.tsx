"use client";

import { useId } from "react";
import { Address } from "@/components/common/address";
import { Amount } from "@/components/common/amount";
import { NetworkChip } from "@/components/common/network-chip";
import { InvoiceStatusMark } from "@/components/features/pay/invoice-status-mark";
import { ReceivedTicks } from "@/components/features/pay/received-ticks";
import {
    DescriptionList,
    DescriptionListDetail,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/patterns/description-list";
import { BillSkeleton } from "@/components/sections/pay/bill-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BILL_COPY, INVOICE_STATUS_MARKS } from "@/lib/bill/constants";
import { explorerAccountUrl } from "@/lib/explorer";
import { useInvoice } from "@/lib/hooks/use-invoice";
import { usePaymentStatus } from "@/lib/hooks/use-payment-status";

type BillSectionProps = { invoiceId: string };

export function BillSection({ invoiceId }: BillSectionProps) {
    const headingId = useId();
    const { data: invoice, isError, refetch, isRefetching } =
        useInvoice(invoiceId);
    const live = usePaymentStatus(invoiceId, false).data;

    if (!invoice && isError) {
        return (
            <Card>
                <CardContent className="items-start gap-md">
                    <p role="alert" className="text-base text-text">
                        {BILL_COPY.loadFailed}
                    </p>
                    <Button
                        emphasis="outline"
                        tone="neutral"
                        loading={isRefetching}
                        onClick={() => void refetch()}
                    >
                        {BILL_COPY.retry}
                    </Button>
                </CardContent>
            </Card>
        );
    }

    if (!invoice) return <BillSkeleton />;

    const status = live?.status ?? invoice.status;
    const received = live?.usdcReceivedMinor ?? invoice.usdcReceivedMinor;

    return (
        <section aria-labelledby={headingId}>
            <Card>
                <CardContent className="gap-lg">
                    <div className="flex flex-wrap items-center justify-between gap-sm">
                        <InvoiceStatusMark status={status} />
                        <NetworkChip network={invoice.network} />
                    </div>
                    <div className="flex flex-col gap-xs">
                        <h1 id={headingId} className="flex flex-col gap-xs">
                            <span className="text-label text-text-secondary">
                                {BILL_COPY.amountDue}
                            </span>
                            <Amount
                                value={invoice.fiatMinor}
                                kind="fiat"
                                currency={invoice.fiatCurrency}
                                size="hero"
                            />
                        </h1>
                        <p className="flex flex-wrap items-baseline gap-x-xs text-sm text-text-secondary">
                            <span>{BILL_COPY.vendorReceives}</span>
                            <Amount
                                value={invoice.usdcTargetMinor}
                                kind="usdc"
                                size="sm"
                            />
                        </p>
                    </div>
                    <ReceivedTicks
                        receivedMinor={received}
                        targetMinor={invoice.usdcTargetMinor}
                        remainingMinor={live?.remainingMinor}
                        tone={INVOICE_STATUS_MARKS[status].tone}
                    />
                    <DescriptionList layout="inline">
                        <DescriptionListItem className="min-h-touch-min">
                            <DescriptionListTerm>{BILL_COPY.paysTo}</DescriptionListTerm>
                            <DescriptionListDetail>
                                <Address
                                    value={invoice.destination}
                                    copy
                                    href={explorerAccountUrl(
                                        invoice.destination,
                                        invoice.network,
                                    )}
                                    className="min-w-0"
                                />
                            </DescriptionListDetail>
                        </DescriptionListItem>
                        <DescriptionListItem>
                            <DescriptionListTerm>{BILL_COPY.note}</DescriptionListTerm>
                            <DescriptionListDetail
                                className={
                                    invoice.note
                                        ? "break-words"
                                        : "text-text-secondary"
                                }
                            >
                                {invoice.note ?? BILL_COPY.noNote}
                            </DescriptionListDetail>
                        </DescriptionListItem>
                    </DescriptionList>
                </CardContent>
            </Card>
        </section>
    );
}
