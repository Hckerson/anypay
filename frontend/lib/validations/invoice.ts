import { z } from "zod";
import { createInvoiceDtoSchema, type CreateInvoiceDto } from "@/lib/contract/schemas";
import { INVOICE_COPY, NOTE_MAX_LENGTH } from "@/lib/invoice/constants";
import { formatFiat, isWithin, parseFiat } from "@/lib/money";
import { FIELD_ERROR_COPY } from "@/lib/pay/constants";
import { isSolanaAddress } from "@/lib/pay/address";

export type InvoiceLimit = { minMinor: string; maxMinor: string };

export type InvoiceFormValues = Omit<CreateInvoiceDto, "note"> & { note: string };

const shape = createInvoiceDtoSchema.shape;

const formSchema = (limit: InvoiceLimit | null) =>
    z
        .object({
            fiatCurrency: shape.fiatCurrency,
            fiatMinor: z.string().trim().min(1, INVOICE_COPY.amountRequired),
            destination: z
                .string()
                .trim()
                .min(1, INVOICE_COPY.addressRequired)
                .refine(isSolanaAddress, FIELD_ERROR_COPY.INVALID_ADDRESS),
            note: z.string().trim().max(NOTE_MAX_LENGTH, INVOICE_COPY.noteTooLong),
            network: shape.network,
        })
        .superRefine((values, context) => {
            if (!values.fiatMinor) return;
            const minor = parseFiat(values.fiatMinor);
            const issue = (message: string) => context.addIssue({ code: "custom", path: ["fiatMinor"], message });
            if (!minor || minor === "0") return issue(INVOICE_COPY.amountInvalid);
            if (!limit || isWithin(minor, limit.minMinor, limit.maxMinor)) return;
            const below = BigInt(minor) < BigInt(limit.minMinor);
            issue(
                below
                    ? INVOICE_COPY.belowMin(formatFiat(limit.minMinor, values.fiatCurrency))
                    : INVOICE_COPY.aboveMax(formatFiat(limit.maxMinor, values.fiatCurrency)),
            );
        });

export type InvoiceValidation =
    | { ok: true; input: CreateInvoiceDto }
    | { ok: false; errors: Partial<Record<keyof InvoiceFormValues, string>> };

export const validateInvoice = (values: InvoiceFormValues, limit: InvoiceLimit | null): InvoiceValidation => {
    const parsed = formSchema(limit).safeParse(values);
    if (!parsed.success) {
        const errors: Partial<Record<keyof InvoiceFormValues, string>> = {};
        for (const issue of parsed.error.issues) {
            const field = issue.path[0] as keyof InvoiceFormValues;
            errors[field] ??= issue.message;
        }
        return { ok: false, errors };
    }
    const { note, fiatMinor, ...rest } = parsed.data;
    return {
        ok: true,
        input: { ...rest, fiatMinor: parseFiat(fiatMinor) ?? "0", ...(note ? { note } : {}) },
    };
};
