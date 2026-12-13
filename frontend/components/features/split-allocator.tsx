"use client";

import { useId, useMemo, useState, type ComponentProps } from "react";
import { SplitAllocatorRow } from "@/components/features/split-allocator-row";
import { SplitAllocatorStatus } from "@/components/features/split-allocator-status";
import { SPLIT_DEFAULTS } from "@/lib/pay/checkout-copy";
import { cleanShare, largestRemainder, mapFieldState, splitRemaining } from "@/lib/pay/split";
import type { SplitItem, SplitLabels } from "@/lib/types";
import { SPLIT_BAR, SPLIT_BAR_OVER, SPLIT_EVEN, SPLIT_SEGMENT } from "@/lib/ui/split-allocator";
import { cn } from "@/lib/utils/cn";

const SEGMENT_FADE = 0.22;

type SplitAllocatorProps = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
    items: SplitItem[];
    labels?: Partial<SplitLabels>;
    total?: number;
    precision?: number;
    prefix?: string;
    suffix?: string;
    locale?: string;
    label?: string;
    value?: Record<string, number>;
    defaultValue?: Record<string, number>;
    onValueChange?: (value: Record<string, number>) => void;
    readOnly?: boolean;
};

export function SplitAllocator({ items, labels: overrides, total = 100, precision = 0, prefix = "", suffix = "%", locale = SPLIT_DEFAULTS.locale, label = SPLIT_DEFAULTS.label, value, defaultValue = {}, onValueChange, readOnly = false, className, ...props }: SplitAllocatorProps) {
    const [inner, setInner] = useState(defaultValue);
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const labels: SplitLabels = { ...SPLIT_DEFAULTS.labels, ...overrides };
    const shares = value ?? inner;
    const id = useId();
    const numbers = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 0, maximumFractionDigits: precision }), [locale, precision]);
    const fmt = (n: number) => `${n < 0 ? "−" : ""}${prefix}${numbers.format(Math.abs(n))}${suffix}`;
    const of = (itemId: string) => shares[itemId] ?? 0;
    const remaining = splitRemaining(total, items.map((i) => of(i.id)), precision);
    const zeros = remaining <= 0 ? items.filter((i) => of(i.id) === 0) : [];

    const update = (next: Record<string, number>) => {
        if (value === undefined) setInner(next);
        onValueChange?.(next);
    };
    const assign = (parts: number[]) => {
        setDrafts({});
        update(Object.fromEntries(items.map((item, i) => [item.id, parts[i]])));
    };
    const setOne = (itemId: string, n: number) => update({ ...Object.fromEntries(items.map((i) => [i.id, of(i.id)])), [itemId]: n });
    const change = (itemId: string, text: string) => {
        const typed = cleanShare(text, precision);
        setDrafts((d) => ({ ...d, [itemId]: typed }));
        setOne(itemId, typed === "" || typed === "." ? 0 : Number(typed));
    };
    const blur = (itemId: string) => setDrafts((d) => Object.fromEntries(Object.entries(d).filter(([key]) => key !== itemId)));
    const even = () => assign(largestRemainder(total, items.map(() => 1), precision));

    return (
        <div
            data-slot="split-allocator"
            data-ui-state={mapFieldState({ failed: remaining < 0, warning: remaining > 0, passed: remaining === 0 && total > 0 })}
            role="group"
            aria-labelledby={`${id}-label`}
            className={cn("grid w-full max-w-sm min-w-0 gap-3", className)}
            {...props}
        >
            <div className="flex items-center justify-between gap-2">
                <span id={`${id}-label`} className="text-base font-medium">
                    {label}
                </span>
                {readOnly ? null : (
                    <button type="button" className={SPLIT_EVEN} onClick={even}>
                        {labels.evenLabel}
                    </button>
                )}
            </div>
            <div aria-hidden className={cn(SPLIT_BAR, remaining < 0 && SPLIT_BAR_OVER)}>
                {items.map((item, i) => (
                    <span
                        key={item.id}
                        className={SPLIT_SEGMENT}
                        style={{ width: `${Math.max(0, (of(item.id) / Math.max(total, total - remaining)) * 100)}%`, opacity: 1 - (i % 4) * SEGMENT_FADE }}
                    />
                ))}
            </div>
            <ul className="m-0 grid list-none gap-2 p-0">
                {items.map((item) => (
                    <SplitAllocatorRow
                        key={item.id}
                        item={item}
                        inputId={`${id}-${item.id}`}
                        statusId={`${id}-status`}
                        share={of(item.id)}
                        shown={drafts[item.id] ?? (of(item.id) ? of(item.id).toFixed(precision) : "")}
                        remaining={remaining}
                        zero={zeros.includes(item)}
                        prefix={prefix}
                        suffix={suffix}
                        labels={labels}
                        fmt={fmt}
                        readOnly={readOnly}
                        onChange={(text) => change(item.id, text)}
                        onBlur={() => blur(item.id)}
                        onGive={() => setOne(item.id, splitRemaining(of(item.id), [-remaining], precision))}
                    />
                ))}
            </ul>
            <SplitAllocatorStatus
                id={`${id}-status`}
                remaining={remaining}
                total={total}
                zeros={zeros}
                locale={locale}
                labels={labels}
                fmt={fmt}
                onScale={() => assign(largestRemainder(total, items.map((i) => of(i.id)), precision))}
                onEven={even}
                readOnly={readOnly}
            />
        </div>
    );
}
