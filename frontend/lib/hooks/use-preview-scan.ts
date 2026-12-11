import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { PreviewRequestDto } from "@/lib/contract/schemas";
import { shouldRetry } from "@/lib/pay/errors";
import { payKeys } from "@/lib/pay/query-keys";

export const usePreviewScan = (address: string | null) =>
    useQuery({
        queryKey: payKeys.previewScan(address ?? ""),
        queryFn: address
            ? async () => {
                  const body: PreviewRequestDto = { address };
                  return (await query.post(routes.scanPreview(), body)).data;
              }
            : skipToken,
        retry: shouldRetry,
    });
