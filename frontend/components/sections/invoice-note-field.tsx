"use client";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import type { useInvoiceForm } from "@/lib/hooks/use-invoice-form";
import { INVOICE_COPY, NOTE_MAX_LENGTH } from "@/lib/invoice/constants";

type Form = ReturnType<typeof useInvoiceForm>;

export function InvoiceNoteField({ form, inputId }: { form: Form; inputId: string }) {
    const error = form.errors.note;
    const left = NOTE_MAX_LENGTH - form.values.note.length;
    return (
        <Field invalid={Boolean(error)} className="flex flex-col gap-(--gaps-xs)">
            <FieldLabel>{INVOICE_COPY.note}</FieldLabel>
            <Textarea
                id={inputId}
                rows={2}
                value={form.values.note}
                onChange={(event) => form.set("note", event.target.value)}
                onBlur={() => form.check("note")}
            />
            <FieldDescription className="figure">{INVOICE_COPY.noteLeft(Math.max(0, left))}</FieldDescription>
            {error ? <FieldError match>{error}</FieldError> : null}
        </Field>
    );
}
