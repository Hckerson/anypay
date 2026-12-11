"use client";

import { Progress } from "@base-ui/react/progress";
import { BILL_COPY, RECEIVED_TICKS, type StatusTone } from "@/lib/bill/constants";
import { formatUsdc, ratioPercent } from "@/lib/money";
import { cn } from "@/lib/utils/cn";

type ReceivedTicksProps = {
    receivedMinor: string;
    targetMinor: string;
    remainingMinor?: string;
    tone: StatusTone;
};

const TICKS = Array.from({ length: RECEIVED_TICKS }, (_, index) => index);

const FILL_CLASS: Partial<Record<StatusTone, string>> = {
    warning: "bg-warning",
    success: "bg-success",
};

export function ReceivedTicks({
    receivedMinor,
    targetMinor,
    remainingMinor,
    tone,
}: ReceivedTicksProps) {
    const percent = ratioPercent(receivedMinor, targetMinor);
    const lit = Math.floor((percent * RECEIVED_TICKS) / 100);
    const caption = BILL_COPY.received(
        formatUsdc(receivedMinor),
        formatUsdc(targetMinor),
    );
    const fill = FILL_CLASS[tone] ?? "bg-text-muted";

    return (
        <Progress.Root
            value={percent}
            getAriaValueText={() => caption}
            className="flex flex-col gap-xs"
        >
            <Progress.Track className="flex h-icon-sm w-full gap-xs">
                {TICKS.map((index) => (
                    <span
                        key={index}
                        className="bg-skeleton relative min-w-0 flex-1 overflow-hidden rounded-xs"
                    >
                        <span
                            className={cn(
                                "absolute inset-0 rounded-xs transition-opacity duration-(--durations-slow) ease-out",
                                fill,
                                index < lit ? "opacity-100" : "opacity-0",
                            )}
                            style={{
                                transitionDelay: `calc(var(--durations-stagger) * ${index})`,
                            }}
                        />
                    </span>
                ))}
            </Progress.Track>
            <span className="flex flex-wrap items-baseline justify-between gap-x-md">
                <Progress.Label className="text-caption text-text-secondary tabular-nums">
                    {caption}
                </Progress.Label>
                {remainingMinor && percent > 0 && percent < 100 ? (
                    <span className="text-caption text-text-secondary tabular-nums">
                        {BILL_COPY.remaining(formatUsdc(remainingMinor))}
                    </span>
                ) : null}
            </span>
        </Progress.Root>
    );
}
