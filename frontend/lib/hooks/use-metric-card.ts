"use client";

import { type KeyboardEvent, type PointerEvent, useMemo, useState } from "react";
import { STATS_COPY, STATS_LOCALE } from "@/lib/stats/constants";
import { deltaOf, keyIndex, scrubIndex, visibleTotal } from "@/lib/stats/chart";
import type { SignupStats } from "@/lib/types/stats";

const NUMBER_FORMAT: Intl.NumberFormatOptions = { maximumFractionDigits: 0 };

export function useMetricCard(stats: SignupStats) {
    const { points, prior, sources, period } = stats;
    const n = points.length;
    const [hidden, setHidden] = useState<Set<number>>(() => new Set());
    const [active, setActive] = useState<number | null>(null);
    const [announce, setAnnounce] = useState("");
    const [scrubbing, setScrubbing] = useState(false);
    const [table, setTable] = useState(false);
    const fmt = useMemo(() => new Intl.NumberFormat(STATS_LOCALE, NUMBER_FORMAT), []);

    const visible = sources.map((_, i) => !hidden.has(i));
    const focusIndex = active !== null && active < n ? active : n - 1;
    const focus = points[focusIndex];
    const base = focusIndex > 0 ? points[focusIndex - 1] : prior;
    const headline = visibleTotal(focus, visible);
    const delta = deltaOf(headline, visibleTotal(base, visible));
    const caption = active === null ? STATS_COPY.caption[period] : STATS_COPY.versus(focus.label, base.label);
    const allZero = points.every((point) => point.values.every((value) => value === 0));

    const onPointerMove = (event: PointerEvent<HTMLDivElement>, plotW: number) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setScrubbing(true);
        setActive(scrubIndex(event.clientX - rect.left, plotW, n));
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const next = keyIndex(event.key, active, n);
        if (next === undefined) return;
        if (next === null) {
            setActive(null);
            return;
        }
        event.preventDefault();
        setScrubbing(true);
        setActive(next);
        const p = points[next];
        setAnnounce(
            `${p.label}: ${sources
                .map((name, i) => (visible[i] ? `${name} ${fmt.format(p.values[i] ?? 0)}` : null))
                .filter(Boolean)
                .join(", ")}`,
        );
    };

    const onBlur = () => {
        setActive(null);
        setScrubbing(false);
    };

    const toggle = (index: number) => {
        setScrubbing(false);
        setHidden((prev) => {
            const next = new Set(prev);
            if (next.has(index)) next.delete(index);
            else if (next.size < sources.length - 1) next.add(index);
            return next;
        });
    };

    const reset = () => {
        setScrubbing(false);
        setActive(null);
    };

    return {
        active: active !== null && active < n ? active : null,
        announce,
        allZero,
        base,
        caption,
        delta,
        fmt,
        focus,
        headline,
        scrubbing,
        table,
        visible,
        onBlur,
        onKeyDown,
        onPointerLeave: () => setActive(null),
        onPointerMove,
        reset,
        setTable,
        toggle,
    };
}

export type MetricCardState = ReturnType<typeof useMetricCard>;
