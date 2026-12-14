import { useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { QUERY_STALE_MS } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { payKeys } from "@/lib/pay/query-keys";

export const useFx = () =>
    useQuery({
        queryKey: payKeys.fx(),
        queryFn: async () => (await query.get(routes.fxTable())).data,
        staleTime: QUERY_STALE_MS,
        refetchInterval: QUERY_STALE_MS,
    });
