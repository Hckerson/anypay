"use client";

import { UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { BREADCRUMB_LABEL, DASHBOARD_LABEL, type DashboardTab } from "@/lib/dashboard/constants";
import { cn } from "@/lib/utils/cn";

type DashboardCrumbsProps = { name: string; home: string; tabs: readonly DashboardTab[]; role: string };

export function DashboardCrumbs({ name, home, tabs, role }: DashboardCrumbsProps) {
    const pathname = usePathname();
    const tab = tabs.find((item) => pathname.startsWith(item.href));
    const crumbs = [{ label: name, href: home }, { label: DASHBOARD_LABEL, href: home }, ...(tab ? [tab] : [])];
    return (
        <ol aria-label={BREADCRUMB_LABEL} className="flex min-w-0 items-center">
            {crumbs.map((crumb, index) => {
                const first = index === 0;
                const last = index === crumbs.length - 1;
                return (
                    <li key={`level-${index}`} className={cn("crumb-in flex min-w-0 items-center", !first && !last && "@max-bar-narrow:hidden")} style={{ "--crumb-index": index } as CSSProperties}>
                        <svg viewBox="0 0 18 22" aria-hidden className="h-5.5 w-4.5 shrink-0 text-foreground/17">
                            <path d="M11.5 4 6.5 18" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                        </svg>
                        <Link
                            href={crumb.href}
                            aria-current={last ? "page" : undefined}
                            className="inline-flex h-8 min-w-0 items-center gap-2 rounded-lg px-2 text-label whitespace-nowrap text-text-secondary transition-colors duration-(--durations-fast) motion-reduce:transition-none hover:bg-wash-hover hover:text-text aria-[current=page]:font-semibold aria-[current=page]:text-text"
                        >
                            {first ? (
                                <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-md bg-linear-135 from-workspace-from to-workspace-to text-micro font-bold text-tile-glyph">
                                    {(crumb.label.trim()[0] ?? "?").toUpperCase()}
                                </span>
                            ) : null}
                            <span className="truncate">{crumb.label}</span>
                            {first || last ? <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={1.6} aria-hidden className="size-3 shrink-0 text-border-dark" /> : null}
                        </Link>
                        {last ? (
                            <span className="ms-1 inline-flex h-5.5 shrink-0 items-center gap-1.5 rounded-full border border-success/25 bg-success/8 px-2 text-caption font-semibold text-success @max-bar-narrow:hidden">
                                <span aria-hidden className="relative size-1.5 rounded-full bg-success after:absolute after:-inset-0.75 after:rounded-full after:border-[1.5px] after:border-success after:animate-status-ping motion-reduce:after:animate-none" />
                                {role}
                            </span>
                        ) : null}
                    </li>
                );
            })}
        </ol>
    );
}
