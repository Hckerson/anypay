import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { PreviewRequestDto } from "@/lib/contract/schemas";
import { shouldRetry } from "@/lib/pay/errors";
import { payKeys } from "@/lib/pay/query-keys";
import { orSeed } from "@/lib/preview/query-keys";
import type { PreviewSeed } from "@/lib/types/preview";

export const usePreviewScan = (address: string | null, seed: PreviewSeed | null = null) =>
    useQuery({
        queryKey: payKeys.previewScan(address ?? ""),
        queryFn: address
            ? () =>
                  orSeed(async () => {
                      const body: PreviewRequestDto = { address };
                      return (await query.post(routes.scanPreview(), body)).data;
                  }, seed?.scan?.address === address ? seed.scan : null)
            : skipToken,
        retry: seed ? false : shouldRetry,
    });
