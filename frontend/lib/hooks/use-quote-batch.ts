import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { PlanResponseDto } from "@/lib/contract/schemas";
import { QUOTE_QUERY_OPTIONS } from "@/lib/pay/constants";
import { batchRequestOf } from "@/lib/pay/flow";
import { payKeys } from "@/lib/pay/query-keys";

export const useQuoteBatch = (id: string, plan: PlanResponseDto | null) =>
    useQuery({
        ...QUOTE_QUERY_OPTIONS,
        queryKey: payKeys.quoteBatch(
            id,
            plan?.owner ?? "",
            plan?.sponsored ?? false,
            plan?.plannedAt ?? "",
        ),
        queryFn: plan?.payable
            ? async () =>
                  (
                      await query.post(
                          routes.checkoutQuoteBatch(id),
                          batchRequestOf(plan),
                      )
                  ).data.quotes
            : skipToken,
    });
