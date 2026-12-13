"use client";

import type { Ref } from "react";
import type { ErrorSummaryItem } from "@/lib/types/form";

type ErrorSummaryProps = { items: ErrorSummaryItem[]; title: string; ref?: Ref<HTMLDivElement> };

export function ErrorSummary({ items, title, ref }: ErrorSummaryProps) {
    if (!items.length && !title) return null;
    return (
        <div ref={ref} tabIndex={-1} role="alert" className="flex flex-col gap-(--gaps-xs) rounded-md border border-error bg-error-light px-(--paddings-md) py-(--paddings-sm) outline-none">
            <p className="text-label text-error">{title}</p>
            {items.length ? (
                <ul className="flex flex-col gap-0.5 text-sm">
                    {items.map((item) => (
                        <li key={item.id}>
                            <a href={`#${item.id}`} className="text-text underline underline-offset-4">{item.message}</a>
                        </li>
                    ))}
                </ul>
            ) : null}
        </div>
    );
}
