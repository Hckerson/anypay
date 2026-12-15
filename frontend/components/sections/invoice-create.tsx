"use client";

import { useState } from "react";
import { InvoiceForm } from "@/components/sections/invoice-form";
import { InvoiceShare } from "@/components/sections/invoice-share";
import type { HealthResponseDto, InvoiceResponseDto } from "@/lib/contract/schemas";
import { useInvoiceForm } from "@/lib/hooks/use-invoice-form";
import type { InvoiceSeed } from "@/lib/types/invoice-seed";

type InvoiceCreateProps = { health: HealthResponseDto | null; seed: InvoiceSeed | null };

export function InvoiceCreate({ health, seed }: InvoiceCreateProps) {
    const [invoice, setInvoice] = useState<InvoiceResponseDto | null>(null);
    const form = useInvoiceForm(health, setInvoice, seed);
    if (invoice) {
        return (
            <InvoiceShare
                invoice={invoice}
                seedLinks={seed?.links ?? null}
                onReset={() => {
                    form.reset();
                    setInvoice(null);
                }}
            />
        );
    }
    return <InvoiceForm form={form} health={health} />;
}
