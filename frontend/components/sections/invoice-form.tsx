"use client";

import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { InvoiceAmountField } from "@/components/sections/invoice-amount-field";
import { InvoiceErrorSummary } from "@/components/sections/invoice-error-summary";
import { InvoiceNetwork } from "@/components/sections/invoice-network";
import { InvoiceNoteField } from "@/components/sections/invoice-note-field";
import { InvoiceWalletField } from "@/components/sections/invoice-wallet-field";
import { Button } from "@/components/ui/button";
import type { HealthResponseDto } from "@/lib/contract/schemas";
import type { useInvoiceForm } from "@/lib/hooks/use-invoice-form";
import { INVOICE_COPY } from "@/lib/invoice/constants";

type InvoiceFormProps = { form: ReturnType<typeof useInvoiceForm>; health: HealthResponseDto | null };

export function InvoiceForm({ form, health }: InvoiceFormProps) {
    const ids = { fiatMinor: useId(), destination: useId(), note: useId() };
    const summaryRef = useRef<HTMLDivElement>(null);
    const [submitted, setSubmitted] = useState(0);
    const items = (["fiatMinor", "destination", "note"] as const).flatMap((field) => {
        const message = form.errors[field];
        return message ? [{ id: ids[field], message }] : [];
    });
    const showSummary = submitted > 0 && (items.length > 0 || Boolean(form.summary));

    useEffect(() => {
        if (showSummary) summaryRef.current?.focus();
    }, [submitted, form.summary, showSummary]);

    const onSubmit = (event: FormEvent) => {
        event.preventDefault();
        form.submit();
        setSubmitted((count) => count + 1);
    };

    return (
        <form noValidate onSubmit={onSubmit} aria-busy={form.pending} className="flex flex-col gap-(--gaps-xl) rounded-lg border border-border bg-background-alt p-(--paddings-lg)">
            <h2 className="text-h4 text-text">{INVOICE_COPY.formTitle}</h2>
            {showSummary ? <InvoiceErrorSummary ref={summaryRef} items={items} message={form.summary} /> : null}
            <InvoiceAmountField form={form} amountId={ids.fiatMinor} />
            <InvoiceWalletField form={form} inputId={ids.destination} />
            <InvoiceNoteField form={form} inputId={ids.note} />
            <InvoiceNetwork health={health} closed={form.mainnetClosed} value={form.values.network} onChange={(network) => form.set("network", network)} />
            <Button type="submit" size="lg" loading={form.pending} aria-label={form.pending ? INVOICE_COPY.submitting : undefined} className="w-full sm:w-fit">
                {INVOICE_COPY.submit}
            </Button>
        </form>
    );
}
