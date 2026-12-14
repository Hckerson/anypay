"use client";

import { SegmentMeter } from "@/components/ui/segment-meter";
import { useCountdownAnnounce } from "@/lib/hooks/use-countdown-announce";
import { runningOut } from "@/lib/pay/bill-checkout";
import { PRICE_HOLD_COPY } from "@/lib/pay/bill-checkout-copy";
import { PAY_COPY, QUOTE_LOCK_SECONDS } from "@/lib/pay/pay-copy";

const NO_TONE_SHIFT = 1;

type PriceHoldTimerProps = { secondsLeft: number };

export function PriceHoldTimer({ secondsLeft }: PriceHoldTimerProps) {
    useCountdownAnnounce(secondsLeft);
    const note = secondsLeft === 0 ? PAY_COPY.expired : runningOut(secondsLeft) ? PRICE_HOLD_COPY.runningOut : null;

    return (
        <div role="timer" aria-label={PAY_COPY.priceHeldFor} className="pt-1">
            <SegmentMeter
                label={PAY_COPY.priceHeldFor}
                value={Math.min(secondsLeft, QUOTE_LOCK_SECONDS)}
                max={QUOTE_LOCK_SECONDS}
                unit={PAY_COPY.seconds}
                warnAt={NO_TONE_SHIFT}
                overAt={NO_TONE_SHIFT}
            />
            {note ? <p className="mt-2 text-caption font-medium text-text">{note}</p> : null}
        </div>
    );
}
