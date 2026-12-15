import { useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { QUERY_STALE_MS } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import type { FxResponseDto } from "@/lib/contract/schemas";
import { payKeys } from "@/lib/pay/query-keys";
import { orSeed } from "@/lib/utils/or-seed";

export const useFx = (seed: FxResponseDto | null = null) =>
    useQuery({
        queryKey: payKeys.fx(),
        queryFn: () => orSeed(async () => (await query.get(routes.fxTable())).data, seed),
        staleTime: QUERY_STALE_MS,
        refetchInterval: QUERY_STALE_MS,
        retry: seed ? false : undefined,
    });
