import { useEffect } from "react";
import { announce } from "@/lib/announce";
import { PRICE_HOLD_COPY } from "@/lib/pay/bill-checkout-copy";
import { COUNTDOWN_ANNOUNCE_SECONDS, PAY_COPY } from "@/lib/pay/pay-copy";

export const useCountdownAnnounce = (seconds: number | null) => {
    useEffect(() => {
        if (seconds === null) return;
        if (seconds === 0) announce(PAY_COPY.expired, "assertive");
        else if (COUNTDOWN_ANNOUNCE_SECONDS.has(seconds)) announce(PRICE_HOLD_COPY.held(seconds));
    }, [seconds]);
};
