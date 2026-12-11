import { useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import { isTerminalInvoice, STATUS_POLL_MS } from "@/lib/pay/constants";
import { shouldRetry } from "@/lib/pay/errors";
import { payKeys } from "@/lib/pay/query-keys";

export const usePaymentStatus = (id: string, enabled = true) =>
    useQuery({
        queryKey: payKeys.status(id),
        queryFn: async () => (await query.get(routes.checkoutStatus(id))).data,
        enabled,
        retry: shouldRetry,
        refetchInterval: (current) =>
            isTerminalInvoice(current.state.data?.status)
                ? false
                : STATUS_POLL_MS,
    });
