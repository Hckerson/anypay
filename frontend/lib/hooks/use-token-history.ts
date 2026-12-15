import { skipToken, useQueries, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import type { HistoryRange } from "@/lib/contract/schemas";
import { routes } from "@/lib/contract/routes";
import { shouldRetry } from "@/lib/pay/errors";
import { HISTORY_STALE_MS } from "@/lib/preview/constants";
import { historyKey, previewKeys } from "@/lib/preview/query-keys";
import { orSeed } from "@/lib/utils/or-seed";
import type { PreviewSeed } from "@/lib/types/preview";

export const useTokenHistory = (mint: string | null, range: HistoryRange, seed: PreviewSeed | null) =>
    useQuery({
        queryKey: previewKeys.history(mint ?? "", range),
        queryFn: mint
            ? () =>
                  orSeed(
                      async () => (await query.get(routes.tokensHistory(mint, { range }))).data,
                      seed?.history[historyKey(mint, range)],
                  )
            : skipToken,
        staleTime: HISTORY_STALE_MS,
        retry: seed ? false : shouldRetry,
        placeholderData: (previous) => previous,
    });

export const useTokenHistories = (mints: readonly string[], range: HistoryRange, seed: PreviewSeed | null) =>
    useQueries({
        queries: mints.map((mint) => ({
            queryKey: previewKeys.history(mint, range),
            queryFn: () =>
                orSeed(
                    async () => (await query.get(routes.tokensHistory(mint, { range }))).data,
                    seed?.history[historyKey(mint, range)],
                ),
            staleTime: HISTORY_STALE_MS,
            retry: seed ? false : shouldRetry,
        })),
    });
