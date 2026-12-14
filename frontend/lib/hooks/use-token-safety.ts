import { useQueries, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import { SLOW_DATA_STALE_MS } from "@/lib/pay/constants";
import { shouldRetry } from "@/lib/pay/errors";
import { payKeys } from "@/lib/pay/query-keys";

export const useTokenSafety = (mint: string, enabled: boolean) =>
    useQuery({
        queryKey: payKeys.safety(mint),
        queryFn: async () => (await query.get(routes.tokensSafety(mint))).data,
        enabled,
        staleTime: SLOW_DATA_STALE_MS,
        retry: shouldRetry,
    });

export const useTokenSafeties = (
    mints: readonly string[],
    running: ReadonlySet<string>,
) =>
    useQueries({
        queries: mints.map((mint) => ({
            queryKey: payKeys.safety(mint),
            queryFn: async () =>
                (await query.get(routes.tokensSafety(mint))).data,
            enabled: running.has(mint),
            staleTime: SLOW_DATA_STALE_MS,
            retry: shouldRetry,
        })),
    });
