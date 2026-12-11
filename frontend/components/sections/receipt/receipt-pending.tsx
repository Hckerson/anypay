import Link from "next/link";
import { Amount } from "@/components/common/amount";
import { NetworkChip } from "@/components/common/network-chip";
import { InvoiceStatusMark } from "@/components/features/pay/invoice-status-mark";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent } from "@/components/ui/card";
import type { ReceiptResponseDto } from "@/lib/contract/schemas";
import { formatUsdc } from "@/lib/money";
import { INVOICE_STATUS } from "@/lib/pay/constants";
import { RECEIPT_COPY, RECEIPT_IDS } from "@/lib/receipt/constants";
import { remainingMinor } from "@/lib/receipt/remaining";

type ReceiptPendingProps = {
    receipt: ReceiptResponseDto;
    checkoutPath: string;
};

export function ReceiptPending({ receipt, checkoutPath }: ReceiptPendingProps) {
    const partial = receipt.status === INVOICE_STATUS.PARTIAL;

    return (
        <section aria-labelledby={RECEIPT_IDS.heading}>
            <Card>
                <CardContent className="items-start gap-lg">
                    <div className="flex w-full flex-wrap items-center justify-between gap-sm">
                        <InvoiceStatusMark status={receipt.status} />
                        <NetworkChip network={receipt.network} />
                    </div>
                    <div className="flex flex-col gap-xs">
                        <h1 id={RECEIPT_IDS.heading} className="font-display text-h3">
                            {RECEIPT_COPY.pendingTitle}
                        </h1>
                        <Amount
                            value={receipt.fiatMinor}
                            kind="fiat"
                            currency={receipt.fiatCurrency}
                            size="lg"
                        />
                    </div>
                    <p className="max-w-prose text-base text-text-secondary">
                        {partial
                            ? RECEIPT_COPY.partialBody(
                                  formatUsdc(
                                      remainingMinor(
                                          receipt.usdcTargetMinor,
                                          receipt.usdcReceivedMinor,
                                      ),
                                  ),
                              )
                            : RECEIPT_COPY.pendingBody}
                    </p>
                    <Link href={checkoutPath} className={buttonVariants()}>
                        {RECEIPT_COPY.backToPayment}
                    </Link>
                </CardContent>
            </Card>
        </section>
    );
}
