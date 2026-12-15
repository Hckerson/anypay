"use client";

import Link from "next/link";
import { Callout } from "@/components/features/callout";
import { CheckoutBill } from "@/components/sections/checkout-bill";
import { CheckoutPay } from "@/components/sections/checkout-pay";
import { PaymentProgress } from "@/components/sections/payment-progress";
import { ShareAndBlink } from "@/components/sections/share-and-blink";
import { WalletHandoff } from "@/components/sections/wallet-handoff";
import { Button } from "@/components/ui/button";
import { SettleSeam } from "@/components/ui/settle-seam";
import type { InvoiceResponseDto, ShareLinksResponseDto, StatusResponseDto } from "@/lib/contract/schemas";
import { usePaymentStatus } from "@/lib/hooks/use-payment-status";
import { useShareLinks } from "@/lib/hooks/use-share-links";
import { INVOICE_STATUS, type InvoiceStatus } from "@/lib/pay/constants";
import { checkoutUrl, HANDOFF_STORES, handoffSessionOf } from "@/lib/pay/handoff";
import { CLOSED_BILL_COPY, PAY_COPY } from "@/lib/pay/pay-copy";
import { CHECKOUT_AREA, CHECKOUT_GRID, CHECKOUT_HANDOFF, CHECKOUT_STEP_OF, CHECKOUT_STEPPER, CHECKOUT_STEPS } from "@/lib/ui/checkout-page";
import type { PaymentDetail } from "@/lib/types";

const PAYABLE: ReadonlySet<InvoiceStatus> = new Set([INVOICE_STATUS.OPEN, INVOICE_STATUS.PARTIAL]);

const CLOSED_TONE = { PAID: "success", UNMATCHED: "warning", EXPIRED: "neutral", CANCELLED: "neutral" } as const;

type CheckoutLiveProps = {
    invoice: InvoiceResponseDto;
    status: StatusResponseDto | null;
    links: ShareLinksResponseDto | null;
    details: PaymentDetail[];
    now: number;
    initialMint: string | null;
};

export function CheckoutLive({ invoice, status: initialStatus, links: initialLinks, details, now, initialMint }: CheckoutLiveProps) {
    const status = usePaymentStatus(invoice.id).data ?? initialStatus;
    const links = useShareLinks(invoice.id).data ?? initialLinks;
    const current: InvoiceStatus = status?.status ?? invoice.status;
    const closed = current === INVOICE_STATUS.OPEN || current === INVOICE_STATUS.PARTIAL ? null : current;

    return (
        <div className={CHECKOUT_GRID}>
            <div className={CHECKOUT_AREA.bill}>
                <SettleSeam data-moment="checkout-steps" segments={CHECKOUT_STEPS} joined={CHECKOUT_STEP_OF[current] ?? 0} className={CHECKOUT_STEPPER} />
                <CheckoutBill bill={{ ...invoice, status: current }} />
            </div>
            <div className={CHECKOUT_AREA.pay}>
                {PAYABLE.has(current) ? (
                    <>
                        <CheckoutPay invoice={invoice} initialMint={initialMint} />
                        <WalletHandoff url={checkoutUrl(invoice.id)} session={handoffSessionOf(invoice)} storeLinks={HANDOFF_STORES} className={CHECKOUT_HANDOFF} />
                    </>
                ) : closed ? (
                    <Callout
                        tone={CLOSED_TONE[closed]}
                        title={CLOSED_BILL_COPY[closed].title}
                        description={CLOSED_BILL_COPY[closed].body}
                        action={
                            closed === INVOICE_STATUS.PAID ? (
                                <Button variant="outline" render={<Link href={invoice.receiptPath} />}>
                                    {CLOSED_BILL_COPY.PAID.action}
                                </Button>
                            ) : undefined
                        }
                    />
                ) : null}
            </div>
            {status ? (
                <div className={CHECKOUT_AREA.progress}>
                    <h2 className="sr-only">{PAY_COPY.progressLabel}</h2>
                    <PaymentProgress status={status} now={now} details={details} />
                </div>
            ) : null}
            {links ? (
                <div className={CHECKOUT_AREA.share}>
                    <ShareAndBlink links={links} />
                </div>
            ) : null}
        </div>
    );
}
