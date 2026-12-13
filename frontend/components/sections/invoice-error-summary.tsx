"use client";

import type { Ref } from "react";
import { INVOICE_COPY } from "@/lib/invoice/constants";

type SummaryItem = { id: string; message: string };

type InvoiceErrorSummaryProps = { items: SummaryItem[]; message: string | null; ref?: Ref<HTMLDivElement> };

export function InvoiceErrorSummary({ items, message, ref }: InvoiceErrorSummaryProps) {
    if (!items.length && !message) return null;
    return (
        <div ref={ref} tabIndex={-1} role="alert" className="flex flex-col gap-(--gaps-xs) rounded-md border border-error bg-error-light px-(--paddings-md) py-(--paddings-sm) outline-none">
            <p className="text-label text-error">{message ?? INVOICE_COPY.summaryTitle}</p>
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
