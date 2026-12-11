"use client";

import { Meter } from "@base-ui/react/meter";
import { useEffect } from "react";
import { announce } from "@/lib/announce";
import { clockOf } from "@/lib/pay/countdown";
import {
    COUNTDOWN_ANNOUNCE_SECONDS,
    COUNTDOWN_WARN_SECONDS,
    PAY_COPY,
    QUOTE_LOCK_SECONDS,
    secondsText,
} from "@/lib/pay/pay-copy";
import { cn } from "@/lib/utils/cn";

type QuoteCountdownProps = { secondsLeft: number | null; announces?: boolean };

export function QuoteCountdown({
    secondsLeft,
    announces = true,
}: QuoteCountdownProps) {
    useEffect(() => {
        if (!announces || secondsLeft === null) return;
        if (secondsLeft === 0) announce(PAY_COPY.expired, "assertive");
        else if (COUNTDOWN_ANNOUNCE_SECONDS.has(secondsLeft)) {
            announce(
                `${PAY_COPY.priceHeldFor} ${secondsText(secondsLeft)}`,
                "polite",
            );
        }
    }, [announces, secondsLeft]);

    if (secondsLeft === null) return null;

    const value = Math.min(secondsLeft, QUOTE_LOCK_SECONDS);
    const expired = value === 0;
    const warn = value <= COUNTDOWN_WARN_SECONDS;

    return (
        <Meter.Root
            value={value}
            min={0}
            max={QUOTE_LOCK_SECONDS}
            aria-label={PAY_COPY.priceHeldFor}
            getAriaValueText={() =>
                expired ? PAY_COPY.expired : secondsText(value)
            }
            className="flex min-w-24 flex-col items-end gap-(--gaps-xs)"
        >
            <span
                aria-hidden
                className={cn(
                    "font-mono text-sm tabular-nums",
                    expired
                        ? "text-error"
                        : warn
                          ? "text-warning"
                          : "text-text-secondary",
                )}
            >
                {expired ? PAY_COPY.expired : clockOf(value)}
            </span>
            <Meter.Track className="h-1 w-full overflow-hidden rounded-full bg-background-muted">
                <Meter.Indicator
                    className={cn(
                        "h-full rounded-full transition-[width] duration-(--durations-slow) ease-linear motion-reduce:transition-none",
                        warn ? "bg-warning" : "bg-primary",
                    )}
                />
            </Meter.Track>
        </Meter.Root>
    );
}
