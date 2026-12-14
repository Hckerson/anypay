import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { ScanRequestDto } from "@/lib/contract/schemas";
import { shouldRetry } from "@/lib/pay/errors";
import { payKeys } from "@/lib/pay/query-keys";

export const useScan = (id: string, owner: string | null) =>
    useQuery({
        queryKey: payKeys.scan(id, owner ?? ""),
        queryFn: owner
            ? async () => {
                  const body: ScanRequestDto = { owner };
                  return (await query.post(routes.scanScan(id), body)).data;
              }
            : skipToken,
        retry: shouldRetry,
    });
