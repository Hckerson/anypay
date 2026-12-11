import { CheckmarkBadge01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Address } from "@/components/common/address";
import { Amount } from "@/components/common/amount";
import { NetworkChip } from "@/components/common/network-chip";
import { InvoiceStatusMark } from "@/components/features/pay/invoice-status-mark";
import {
    DescriptionList,
    DescriptionListDetail,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/patterns/description-list";
import { Card, CardContent } from "@/components/ui/card";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import type {
    InvoiceResponseDto,
    ReceiptResponseDto,
} from "@/lib/contract/schemas";
import { explorerAccountUrl } from "@/lib/explorer";
import { isZero } from "@/lib/money";
import {
    RECEIPT_COPY,
    RECEIPT_IDS,
    RECEIPT_TIME_FORMAT,
} from "@/lib/receipt/constants";
import { dateFormatter } from "@/lib/utils/date-formatter";

type ReceiptSummaryProps = {
    receipt: ReceiptResponseDto;
    invoice: InvoiceResponseDto;
    verifiedAt: string;
};

export function ReceiptSummary({
    receipt,
    invoice,
    verifiedAt,
}: ReceiptSummaryProps) {
    const overpaid =
        receipt.overpayMinor && !isZero(receipt.overpayMinor)
            ? receipt.overpayMinor
            : null;

    return (
        <section aria-labelledby={RECEIPT_IDS.heading}>
            <Card>
                <CardContent className="gap-lg">
                    <div className="flex flex-wrap items-center justify-between gap-sm">
                        <InvoiceStatusMark status={receipt.status} />
                        <NetworkChip network={receipt.network} />
                    </div>
                    <div className="flex flex-col gap-xs">
                        <h1 id={RECEIPT_IDS.heading} className="flex flex-col gap-xs">
                            <span className="text-label text-text-secondary">
                                {RECEIPT_COPY.billPaid}
                            </span>
                            <Amount
                                value={receipt.fiatMinor}
                                kind="fiat"
                                currency={receipt.fiatCurrency}
                                size="hero"
                            />
                        </h1>
                        <p className="flex flex-wrap items-center gap-x-xs text-sm text-success">
                            <HugeiconsIcon
                                aria-hidden
                                icon={CheckmarkBadge01Icon}
                                strokeWidth={ICON_STROKE_WIDTH}
                                className="size-icon-sm"
                            />
                            <span className="font-medium">{RECEIPT_COPY.verified}</span>
                        </p>
                    </div>
                    <DescriptionList layout="inline">
                        <DescriptionListItem className="min-h-touch-min">
                            <DescriptionListTerm>{RECEIPT_COPY.paidTo}</DescriptionListTerm>
                            <DescriptionListDetail>
                                <Address
                                    value={invoice.destination}
                                    copy
                                    href={explorerAccountUrl(
                                        invoice.destination,
                                        receipt.network,
                                    )}
                                    className="min-w-0"
                                />
                            </DescriptionListDetail>
                        </DescriptionListItem>
                        <DescriptionListItem>
                            <DescriptionListTerm>
                                {RECEIPT_COPY.vendorReceived}
                            </DescriptionListTerm>
                            <DescriptionListDetail>
                                <Amount value={receipt.usdcReceivedMinor} kind="usdc" size="sm" />
                            </DescriptionListDetail>
                        </DescriptionListItem>
                        {overpaid ? (
                            <DescriptionListItem>
                                <DescriptionListTerm>{RECEIPT_COPY.overpaid}</DescriptionListTerm>
                                <DescriptionListDetail>
                                    <Amount value={overpaid} kind="usdc" size="sm" />
                                </DescriptionListDetail>
                            </DescriptionListItem>
                        ) : null}
                        <DescriptionListItem>
                            <DescriptionListTerm>{RECEIPT_COPY.verifiedAt}</DescriptionListTerm>
                            <DescriptionListDetail>
                                <time dateTime={verifiedAt} className="tabular-nums">
                                    {dateFormatter(verifiedAt, RECEIPT_TIME_FORMAT)}
                                </time>
                            </DescriptionListDetail>
                        </DescriptionListItem>
                        {invoice.note ? (
                            <DescriptionListItem>
                                <DescriptionListTerm>{RECEIPT_COPY.note}</DescriptionListTerm>
                                <DescriptionListDetail className="break-words">
                                    {invoice.note}
                                </DescriptionListDetail>
                            </DescriptionListItem>
                        ) : null}
                    </DescriptionList>
                </CardContent>
            </Card>
        </section>
    );
}
