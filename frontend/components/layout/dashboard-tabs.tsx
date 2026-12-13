"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type KeyboardEvent, useLayoutEffect, useRef } from "react";
import type { DashboardTab } from "@/lib/dashboard/constants";
import { SECTION_NAV_LABEL } from "@/lib/dashboard/constants";
import { cn } from "@/lib/utils/cn";

const STEP: Record<string, (at: number, last: number) => number> = {
    ArrowRight: (at, last) => (at === last ? 0 : at + 1),
    ArrowLeft: (at, last) => (at === 0 ? last : at - 1),
    Home: () => 0,
    End: (_, last) => last,
};

const place = (marker: HTMLElement | null, target: HTMLElement | null, inset = 0) => {
    if (!marker || !target) return;
    marker.style.translate = `${target.offsetLeft + inset}px 0`;
    marker.style.width = `${Math.max(0, target.offsetWidth - inset * 2)}px`;
};

export function DashboardTabs({ tabs }: { tabs: readonly DashboardTab[] }) {
    const pathname = usePathname();
    const listRef = useRef<HTMLUListElement>(null);
    const lineRef = useRef<HTMLLIElement>(null);
    const hoverRef = useRef<HTMLLIElement>(null);
    const current = tabs.findIndex((tab) => pathname.startsWith(tab.href));
    const links = () => Array.from(listRef.current?.querySelectorAll("a") ?? []);

    useLayoutEffect(() => {
        const placeLine = () => place(lineRef.current, links()[current] ?? null, 8);
        placeLine();
        const observer = new ResizeObserver(placeLine);
        if (listRef.current) observer.observe(listRef.current);
        return () => observer.disconnect();
    }, [current]);

    const hover = (target: HTMLElement | null) => {
        if (hoverRef.current) hoverRef.current.style.opacity = target ? "1" : "0";
        place(hoverRef.current, target);
    };

    const onKeyDown = (event: KeyboardEvent) => {
        const nodes = links();
        const at = nodes.indexOf(document.activeElement as HTMLAnchorElement);
        const step = STEP[event.key];
        if (at < 0 || !step) return;
        event.preventDefault();
        nodes[step(at, nodes.length - 1)]?.focus();
    };

    return (
        <nav aria-label={SECTION_NAV_LABEL}>
            <ul ref={listRef} onKeyDown={onKeyDown} onPointerLeave={() => hover(null)} className="no-scrollbar relative flex h-11 items-center gap-0.5 overflow-x-auto px-3">
                <li ref={hoverRef} aria-hidden className="pointer-events-none absolute top-1.5 start-0 h-8 rounded-lg bg-wash-hover opacity-0 motion-safe:transition-opacity motion-safe:duration-(--durations-fast) pointer-coarse:top-0 pointer-coarse:h-touch-min motion-safe:transition-[translate,width,opacity] motion-safe:duration-(--durations-normal) motion-safe:ease-(--timing-functions-out)" />
                <li ref={lineRef} aria-hidden className={cn("pointer-events-none absolute bottom-0 start-0 h-0.5 rounded-full bg-text after:absolute after:inset-x-3/10 after:-top-0.5 after:h-1 after:rounded-full after:bg-accent after:opacity-55 after:blur-xs motion-safe:transition-[translate,width] motion-safe:duration-(--durations-normal) motion-safe:ease-(--timing-functions-out)", current < 0 && "hidden")} />
                {tabs.map((tab, index) => (
                    <li key={tab.href}>
                        <Link
                            href={tab.href}
                            aria-current={index === current ? "page" : undefined}
                            onPointerEnter={(event) => hover(event.currentTarget)}
                            onFocus={(event) => hover(event.currentTarget)}
                            onBlur={() => hover(null)}
                            className="relative inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-label whitespace-nowrap text-muted-foreground transition-colors duration-(--durations-fast) motion-reduce:transition-none hover:text-text aria-[current=page]:font-semibold aria-[current=page]:text-text pointer-coarse:min-h-touch-min"
                        >
                            {tab.label}
                            {tab.count === undefined ? null : (
                                <span className="figure inline-grid h-4.5 min-w-5 place-items-center rounded-full bg-background-muted px-1.5 text-micro text-text-secondary in-aria-[current=page]:bg-accent/12 in-aria-[current=page]:text-accent">
                                    {tab.count}
                                </span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
