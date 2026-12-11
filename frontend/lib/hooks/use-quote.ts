import { skipToken, useQuery } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { CreateQuoteDto } from "@/lib/contract/schemas";
import { QUOTE_QUERY_OPTIONS } from "@/lib/pay/constants";
import { payKeys } from "@/lib/pay/query-keys";

export const useQuote = (id: string, input: CreateQuoteDto | null) =>
    useQuery({
        ...QUOTE_QUERY_OPTIONS,
        queryKey: payKeys.quote(
            id,
            input?.owner ?? "",
            input?.mint ?? "",
            input?.sponsored ?? false,
        ),
        queryFn: input
            ? async () =>
                  (await query.post(routes.checkoutQuote(id), input)).data
            : skipToken,
    });
