import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { PlanRequestDto } from "@/lib/contract/schemas";
import { payKeys } from "@/lib/pay/query-keys";

export const usePlan = (
    id: string,
    owner: string | null,
    sponsored = false,
    enabled = true,
) =>
    useQuery({
        queryKey: payKeys.plan(id, owner ?? "", sponsored),
        queryFn:
            owner && enabled
                ? async () => {
                      const body: PlanRequestDto = { owner, sponsored };
                      return (await query.post(routes.planPlan(id), body))
                          .data;
                  }
                : skipToken,
        staleTime: Infinity,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
