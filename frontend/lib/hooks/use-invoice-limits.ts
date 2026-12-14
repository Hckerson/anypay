import { useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import { payKeys } from "@/lib/pay/query-keys";

export const useInvoiceLimits = (enabled: boolean) =>
    useQuery({
        queryKey: payKeys.invoiceLimits(),
        queryFn: async () => (await query.get(routes.invoicesLimits())).data,
        enabled,
    });
