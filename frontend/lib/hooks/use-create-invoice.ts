import { useMutation } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { CreateInvoiceDto } from "@/lib/contract/schemas";
import { IDEMPOTENCY_KEY_HEADER } from "@/lib/invoice/constants";

export const useCreateInvoice = () =>
    useMutation({
        mutationFn: async ({ input, key }: { input: CreateInvoiceDto; key: string }) =>
            (await query.post(routes.invoicesCreate(), input, { headers: { [IDEMPOTENCY_KEY_HEADER]: key } })).data,
    });
