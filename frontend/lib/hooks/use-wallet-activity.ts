import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import type { ActivityRequestDto } from "@/lib/contract/schemas";
import { routes } from "@/lib/contract/routes";
import { shouldRetry } from "@/lib/pay/errors";
import { previewKeys } from "@/lib/preview/query-keys";
import { orSeed } from "@/lib/utils/or-seed";
import type { PreviewSeed } from "@/lib/types/preview";

export const useWalletActivity = (address: string | null, seed: PreviewSeed | null) =>
    useQuery({
        queryKey: previewKeys.activity(address ?? ""),
        queryFn: address
            ? () =>
                  orSeed(async () => {
                      const body: ActivityRequestDto = { address };
                      return (await query.post(routes.scanActivity(), body)).data;
                  }, seed?.activity)
            : skipToken,
        retry: seed ? false : shouldRetry,
    });
