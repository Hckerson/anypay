"use client";

import { useState } from "react";
import { HoldSeam } from "@/components/features/hold-seam";
import { PriceHoldTimer } from "@/components/features/price-hold-timer";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { priceLinesOf } from "@/lib/pay/bill-checkout";
import { PRICE_HOLD_COPY } from "@/lib/pay/bill-checkout-copy";
import { PAY_ACTION } from "@/lib/pay/constants";
import { ACTION_LABEL, PAY_COPY, QUOTE_LOCK_SECONDS } from "@/lib/pay/pay-copy";
import type { QuoteLine } from "@/lib/pay/quote-lines";
import type { PriceHoldQuote } from "@/lib/types/bill-checkout";
import { DETAIL_ACTIONS, DETAIL_BUTTON, DETAIL_LABEL, DETAIL_PANEL, DETAIL_ROW, DETAIL_VALUE } from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

type PriceHoldProps = {
    lines: QuoteLine[];
    quote: PriceHoldQuote;
    secondsLeft: number | null;
    onPay: () => void | Promise<void>;
    onCancel: () => void;
    onRequote: () => void;
    busy?: boolean;
    className?: string;
};

export function PriceHold({ lines, quote, secondsLeft, onPay, onCancel, onRequote, busy = false, className }: PriceHoldProps) {
    const [paying, setPaying] = useState(false);
    const working = busy || paying;
    const expired = secondsLeft === 0;

    const pay = async () => {
        if (working || expired) return;
        setPaying(true);
        try {
            await onPay();
        } finally {
            setPaying(false);
        }
    };

    return (
        <div role="group" aria-label={PRICE_HOLD_COPY.region} className={className}>
            <div className={cn(DETAIL_PANEL, "relative overflow-hidden")}>
                {secondsLeft === null ? null : <HoldSeam share={Math.min(secondsLeft, QUOTE_LOCK_SECONDS) / QUOTE_LOCK_SECONDS} />}
                <dl className="space-y-2.5">
                    {priceLinesOf(lines, quote).map((line) => (
                        <div key={line.id} className={DETAIL_ROW}>
                            <dt className={DETAIL_LABEL}>{line.label}</dt>
                            <dd className={cn(DETAIL_VALUE, line.emphasize ? "font-semibold" : "font-medium")}>{line.value}</dd>
                        </div>
                    ))}
                </dl>
                {secondsLeft === null ? null : <PriceHoldTimer secondsLeft={secondsLeft} />}
            </div>
            <div className={DETAIL_ACTIONS}>
                <Button variant="secondary" disabled={working} onClick={onCancel} className={DETAIL_BUTTON}>
                    {PRICE_HOLD_COPY.cancel}
                </Button>
                {expired ? (
                    <Button onClick={onRequote} className={DETAIL_BUTTON}>
                        {ACTION_LABEL[PAY_ACTION.requote]}
                    </Button>
                ) : (
                    <Button disabled={working} onClick={pay} className={DETAIL_BUTTON}>
                        {working ? (
                            <>
                                <Spinner className="size-3.5" />
                                <span>{PRICE_HOLD_COPY.processing}</span>
                            </>
                        ) : (
                            <span>{PAY_COPY.pay}</span>
                        )}
                    </Button>
                )}
            </div>
        </div>
    );
}
