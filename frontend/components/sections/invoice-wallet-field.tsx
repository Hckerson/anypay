"use client";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { useInvoiceForm } from "@/lib/hooks/use-invoice-form";
import { INVOICE_COPY } from "@/lib/invoice/constants";

type Form = ReturnType<typeof useInvoiceForm>;

export function InvoiceWalletField({ form, inputId }: { form: Form; inputId: string }) {
    const error = form.errors.destination;
    return (
        <Field invalid={Boolean(error)} className="flex flex-col gap-(--gaps-xs)">
            <FieldLabel>{INVOICE_COPY.destination}</FieldLabel>
            <Input
                id={inputId}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="addr"
                value={form.values.destination}
                onValueChange={(value: string) => form.set("destination", value)}
                onBlur={() => form.check("destination")}
            />
            <FieldDescription>{INVOICE_COPY.destinationHint}</FieldDescription>
            {error ? <FieldError match>{error}</FieldError> : null}
        </Field>
    );
}
