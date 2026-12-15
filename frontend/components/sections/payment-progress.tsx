"use client";

import { TransactionList } from "@/components/features/transaction-list";
import { BILL_COPY } from "@/lib/bill/constants";
import type { StatusResponseDto } from "@/lib/contract/schemas";
import type { PaymentDetail } from "@/lib/types";
import { formatUsdcAmount } from "@/lib/money";
import { PROGRESS_COPY } from "@/lib/pay/checkout-copy";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import { paymentGroups } from "@/lib/pay/progress";

type PaymentProgressProps = { status: StatusResponseDto; now: number; details?: PaymentDetail[] };

export function PaymentProgress({ status, now, details }: PaymentProgressProps) {
    const groups = paymentGroups(status, now, details);
    return (
        <section aria-label={PAY_COPY.progressLabel} className="flex flex-col gap-(--gaps-sm)">
            <p className="figure text-sm text-text-secondary">
                {BILL_COPY.received(formatUsdcAmount(status.usdcReceivedMinor), formatUsdcAmount(status.usdcTargetMinor))}
                {" · "}
                {BILL_COPY.remaining(formatUsdcAmount(status.remainingMinor))}
            </p>
            {groups.length ? (
                <TransactionList groups={groups} labels={PROGRESS_COPY} />
            ) : (
                <p className="text-sm text-text-secondary">{PROGRESS_COPY.noPayments}</p>
            )}
        </section>
    );
}
