import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import { payKeys } from "@/lib/pay/query-keys";

export const useShareLinks = (id: string | null) =>
    useQuery({
        queryKey: payKeys.shareLinks(id ?? ""),
        queryFn: id ? async () => (await query.get(routes.shareLinks(id))).data : skipToken,
    });
