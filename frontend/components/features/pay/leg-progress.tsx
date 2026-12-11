"use client";

import { useEffect, useRef } from "react";
import { LegRow } from "@/components/features/pay/leg-row";
import { announce } from "@/lib/announce";
import type { PaymentResponseDto } from "@/lib/contract/schemas";
import { explorerTxUrl } from "@/lib/explorer";
import { LEG_STATUS, type BatchLeg, type LegStatus } from "@/lib/pay/batch";
import { LEG_COPY, PAY_COPY } from "@/lib/pay/pay-copy";
import type { QuoteLine } from "@/lib/pay/quote-lines";
import type { Network } from "@/lib/wallet/config";

type LegProgressProps = {
    legs: BatchLeg[];
    lines: QuoteLine[];
    payments: PaymentResponseDto[];
    network: Network | null;
};

export function LegProgress({ legs, lines, payments, network }: LegProgressProps) {
    const heard = useRef(new Map<string, LegStatus>());

    useEffect(() => {
        legs.forEach((leg, index) => {
            if (heard.current.get(leg.quoteId) === leg.status) return;
            heard.current.set(leg.quoteId, leg.status);
            if (leg.status === LEG_STATUS.waiting) return;
            announce(
                `${lines[index]?.symbol ?? ""} ${LEG_COPY[leg.status]}`.trim(),
                leg.status === LEG_STATUS.failed ? "assertive" : "polite",
            );
        });
    }, [legs, lines]);

    const linkOf = (leg: BatchLeg) => {
        const signature = payments.find(
            (payment) => payment.id === leg.paymentId,
        )?.signature;
        return signature && network ? explorerTxUrl(signature, network) : null;
    };

    return (
        <ol
            aria-label={PAY_COPY.progressLabel}
            className="flex flex-col divide-y divide-border [&>li]:py-(--paddings-sm)"
        >
            {legs.map((leg, index) => (
                <LegRow
                    key={leg.quoteId}
                    leg={leg}
                    line={lines[index]}
                    href={linkOf(leg)}
                />
            ))}
        </ol>
    );
}
