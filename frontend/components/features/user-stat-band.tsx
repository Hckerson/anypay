import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UsersQuery, UsersStats } from "@/lib/types/users";
import { DEVL_CARD, DEVL_STAT_BUTTON } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { STAT_SEGMENTS, STAT_WARN_SHARE } from "@/lib/users/constants";
import { filterHref } from "@/lib/users/query";
import { cn } from "@/lib/utils/cn";

const LABEL = "truncate text-caption text-muted-foreground";

const FIGURE = "font-heading text-h4 font-semibold tabular-nums";

export function UserStatBand({ stats, query }: { stats: UsersStats; query: UsersQuery }) {
    const copy = USERS_COPY.stats;
    const share = stats.total ? stats.admins / stats.total : 0;
    const filled = Math.round(share * STAT_SEGMENTS);
    return (
        <section aria-label={USERS_COPY.overview} className={cn(DEVL_CARD, "grid grid-cols-3 divide-x divide-foreground/8 dark:divide-foreground/6")}>
            <div className="flex min-w-0 flex-col gap-2 p-3 @xl:gap-2.5 @xl:px-4 @xl:py-3.5">
                <div className="flex items-baseline justify-between">
                    <span className="text-caption text-muted-foreground">{copy.admins}</span>
                    <span className="hidden text-caption text-muted-foreground tabular-nums @xl:inline">{copy.members(stats.total - stats.admins)}</span>
                </div>
                <span className={FIGURE}>
                    {stats.admins} <span className="text-base font-normal text-muted-foreground">{copy.of(stats.total)}</span>
                </span>
                <div aria-hidden="true" className="flex h-1.5 gap-px overflow-hidden rounded-full @xl:gap-0.5">
                    {Array.from({ length: STAT_SEGMENTS }, (_, i) => (
                        <span
                            key={i}
                            className={cn(
                                "h-full flex-1 rounded-full transition-colors duration-(--durations-slow)",
                                i < filled ? (share > STAT_WARN_SHARE ? "bg-warning" : "bg-primary") : "bg-muted",
                            )}
                        />
                    ))}
                </div>
            </div>
            <Link href={filterHref(query, { status: "PENDING" })} scroll={false} className={DEVL_STAT_BUTTON}>
                <span className={LABEL}>
                    <span className="@xl:hidden">{copy.pendingShort}</span>
                    <span className="hidden @xl:inline">{copy.pending}</span>
                </span>
                <span className={FIGURE}>{stats.pending}</span>
                <span className="hidden text-caption text-muted-foreground @xl:block">{copy.pendingNote}</span>
            </Link>
            <Link href={filterHref(query, { status: "ACTIVE", noTwoFactor: true })} scroll={false} className={DEVL_STAT_BUTTON}>
                <span className={LABEL}>
                    <span className="@xl:hidden">{copy.twoFactorShort}</span>
                    <span className="hidden @xl:inline">{copy.twoFactor}</span>
                </span>
                <span className={cn(FIGURE, "flex items-center gap-2")}>
                    {stats.twoFactorPct}%
                    {stats.twoFactorPct < 100 ? (
                        <HugeiconsIcon icon={DEVL_ICONS.shieldOff} strokeWidth={DEVL_ICON_STROKE} className="size-4 text-warning" aria-hidden="true" />
                    ) : null}
                </span>
                <span className="hidden text-caption text-muted-foreground @xl:block">
                    <span className="tabular-nums">{stats.withoutTwoFactor}</span> {copy.without(stats.withoutTwoFactor)}
                </span>
            </Link>
        </section>
    );
}
