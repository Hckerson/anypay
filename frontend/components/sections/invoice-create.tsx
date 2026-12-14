"use client";

import { useState } from "react";
import { InvoiceForm } from "@/components/sections/invoice-form";
import { InvoiceShare } from "@/components/sections/invoice-share";
import type { HealthResponseDto, InvoiceResponseDto } from "@/lib/contract/schemas";
import { useInvoiceForm } from "@/lib/hooks/use-invoice-form";

export function InvoiceCreate({ health }: { health: HealthResponseDto | null }) {
    const [invoice, setInvoice] = useState<InvoiceResponseDto | null>(null);
    const form = useInvoiceForm(health, setInvoice);
    if (invoice) {
        return (
            <InvoiceShare
                invoice={invoice}
                onReset={() => {
                    form.reset();
                    setInvoice(null);
                }}
            />
        );
    }
    return <InvoiceForm form={form} health={health} />;
}
