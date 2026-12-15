import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { ShareLinksResponseDto } from "@/lib/contract/schemas";
import { payKeys } from "@/lib/pay/query-keys";
import { orSeed } from "@/lib/utils/or-seed";

export const useShareLinks = (id: string | null, seed: ShareLinksResponseDto | null = null) =>
    useQuery({
        queryKey: payKeys.shareLinks(id ?? ""),
        queryFn: id ? () => orSeed(async () => (await query.get(routes.shareLinks(id))).data, seed) : skipToken,
        retry: seed ? false : undefined,
    });
