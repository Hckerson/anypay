"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, type KeyboardEvent } from "react";
import { PaginationCompact } from "@/components/patterns/pagination-compact";
import { PaginationIcon } from "@/components/patterns/pagination-icon";
import { PaginationStep } from "@/components/patterns/pagination-step";
import { PAGINATION_COPY, buildSlots, clampPage } from "@/lib/pagination";
import {
    PAGINATION_BUTTON,
    PAGINATION_GAP,
    PAGINATION_INDICATOR,
    PAGINATION_LIST,
    PAGINATION_ROOT,
    PAGINATION_ROW,
    PAGINATION_SIZE,
    type PaginationSize,
} from "@/lib/ui/pagination";
import { cn } from "@/lib/utils/cn";

export type PaginationProps = {
    count: number;
    page: number;
    hrefFor: (page: number) => string;
    siblings?: number;
    boundaries?: number;
    size?: PaginationSize;
    variant?: "full" | "compact";
    className?: string;
};

export function Pagination({ count: total, page, hrefFor, siblings = 1, boundaries = 1, size = "md", variant = "full", className }: PaginationProps) {
    const count = Math.max(1, Math.floor(total));
    const current = clampPage(page, 1, count);
    const list = useRef<HTMLDivElement>(null);
    const nav = useRef<HTMLElement>(null);
    const links = useRef(new Map<number, HTMLAnchorElement>());
    const slots = useMemo(() => buildSlots(count, current, Math.max(0, siblings), Math.max(0, boundaries)), [count, current, siblings, boundaries]);

    const layoutKey = `${slots.join()}|${size}|${variant}`;

    const measure = useEffectEvent(() => {
        const box = list.current;
        const el = links.current.get(current);
        if (!box) return;
        box.dataset.ready = el ? "true" : "false";
        if (!el) return;
        box.style.setProperty("--pag-x", `${el.offsetLeft}px`);
        box.style.setProperty("--pag-w", `${el.offsetWidth}px`);
    });

    useLayoutEffect(() => {
        if (layoutKey) measure();
    }, [layoutKey]);

    useEffect(() => {
        const box = list.current;
        if (!box || !layoutKey) return;
        const frame = requestAnimationFrame(() => {
            box.dataset.anim = "true";
        });
        const onResize = () => measure();
        const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(onResize);
        observer?.observe(box);
        window.addEventListener("resize", onResize);
        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
            window.removeEventListener("resize", onResize);
        };
    }, [layoutKey]);

    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key) || !(event.target instanceof HTMLAnchorElement)) return;
        const focusables = Array.from(nav.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []);
        const index = focusables.indexOf(event.target);
        if (index < 0) return;
        const last = focusables.length - 1;
        const next = { ArrowLeft: Math.max(0, index - 1), ArrowRight: Math.min(last, index + 1), Home: 0, End: last }[event.key] ?? index;
        event.preventDefault();
        focusables[next]?.focus();
    };

    const prev = (
        <PaginationStep href={hrefFor(current - 1)} label={PAGINATION_COPY.previous} disabled={current <= 1}>
            <PaginationIcon path="left" />
        </PaginationStep>
    );
    const next = (
        <PaginationStep href={hrefFor(current + 1)} label={PAGINATION_COPY.next} disabled={current >= count}>
            <PaginationIcon path="right" />
        </PaginationStep>
    );

    return (
        <nav ref={nav} aria-label={PAGINATION_COPY.label} className={cn(PAGINATION_ROOT, PAGINATION_SIZE[size], className)} data-size={size} data-variant={variant} onKeyDown={onKeyDown}>
            {variant === "compact" ? (
                <PaginationCompact count={count} current={current} hrefFor={hrefFor} prev={prev} next={next} />
            ) : (
                <div className={PAGINATION_ROW}>
                    {prev}
                    <div ref={list} className={PAGINATION_LIST}>
                        <span className={PAGINATION_INDICATOR} aria-hidden="true" />
                        {slots.map((slot) =>
                            typeof slot === "number" ? (
                                <Link
                                    key={slot}
                                    ref={(el) => {
                                        if (el) links.current.set(slot, el);
                                        else links.current.delete(slot);
                                    }}
                                    href={hrefFor(slot)}
                                    scroll={false}
                                    className={PAGINATION_BUTTON}
                                    aria-label={PAGINATION_COPY.page(slot)}
                                    aria-current={slot === current ? "page" : undefined}
                                >
                                    {slot}
                                </Link>
                            ) : (
                                <span key={slot} className={PAGINATION_GAP} aria-hidden="true">
                                    &hellip;
                                </span>
                            ),
                        )}
                    </div>
                    {next}
                </div>
            )}
        </nav>
    );
}
