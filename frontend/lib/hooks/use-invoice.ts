import { useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import { shouldRetry } from "@/lib/pay/errors";
import { payKeys } from "@/lib/pay/query-keys";

export const useInvoice = (id: string) =>
    useQuery({
        queryKey: payKeys.invoice(id),
        queryFn: async () =>
            (await query.get(routes.invoicesFindPublic(id))).data,
        retry: shouldRetry,
    });
