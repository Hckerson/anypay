"use client";

import { useCloseMobileSidebar } from "@/components/layout/app-shell/use-close-mobile-sidebar";
import { Link } from "@/components/patterns/link";
import {
    PlanUsageShare,
    UsageBar,
    planUsageThresholds,
} from "@/components/patterns/usage-meter";
import { buttonVariants } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import type { ReactNode } from "react";

export interface PlanUsageProps {
    action?: { href: string; label: string };
    limit: number;
    note?: ReactNode;
    unit?: string;
    title: string;
    used: number;
}

export function PlanUsage({
    action,
    limit,
    note,
    title,
    unit,
    used,
}: PlanUsageProps) {
    const closeMobile = useCloseMobileSidebar();
    return (
        <div className="flex flex-col gap-2.5 border-t px-2 pt-3 pb-1 text-sm group-data-[collapsible=icon]:hidden">
            <div className="flex items-baseline justify-between gap-2">
                <span className="truncate font-medium">{title}</span>
                <PlanUsageShare
                    className="shrink-0 text-xs"
                    limit={limit}
                    used={used}
                />
            </div>
            <UsageBar
                {...planUsageThresholds}
                limit={limit}
                size="sm"
                used={used}
            />
            {(unit || note) && (
                <div className="text-muted-foreground flex flex-col gap-0.5 text-xs text-pretty">
                    {unit && (
                        <p>
                            <span className="text-foreground tabular-nums">
                                {formatNumber(used)}
                            </span>{" "}
                            of{" "}
                            <span className="tabular-nums">
                                {formatNumber(limit)}
                            </span>{" "}
                            {unit}
                        </p>
                    )}
                    {note && <p>{note}</p>}
                </div>
            )}
            {action && (
                <Link
                    href={action.href}
                    onClick={closeMobile}
                    className={buttonVariants({ size: "sm" })}
                >
                    {action.label}
                </Link>
            )}
        </div>
    );
}
