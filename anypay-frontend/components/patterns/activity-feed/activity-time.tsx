"use client";

import { formatDate, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils/cn";

export interface ActivityTimeProps {
    className?: string;
    date: Date;
    now: Date;
    timeZone?: string;
}

export function ActivityTime({
    className,
    date,
    now,
    timeZone = "UTC",
}: ActivityTimeProps) {
    return (
        <time
            dateTime={date.toISOString()}
            title={formatDate(date, "date-time", timeZone)}
            className={cn(
                "text-muted-foreground text-xs whitespace-nowrap",
                className,
            )}
        >
            {formatRelativeTime(date, now, { timeZone })}
        </time>
    );
}
