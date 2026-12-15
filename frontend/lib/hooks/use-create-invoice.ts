import { useMutation } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { CreateInvoiceDto } from "@/lib/contract/schemas";
import { IDEMPOTENCY_KEY_HEADER } from "@/lib/invoice/constants";
import { sampleInvoiceFrom } from "@/lib/invoice/sample";
import type { InvoiceSeed } from "@/lib/types/invoice-seed";
import { orSeed } from "@/lib/utils/or-seed";

export const useCreateInvoice = (seed: InvoiceSeed | null = null) =>
    useMutation({
        mutationFn: ({ input, key }: { input: CreateInvoiceDto; key: string }) =>
            orSeed(
                async () => (await query.post(routes.invoicesCreate(), input, { headers: { [IDEMPOTENCY_KEY_HEADER]: key } })).data,
                seed ? sampleInvoiceFrom(input, seed) : null,
            ),
    });
