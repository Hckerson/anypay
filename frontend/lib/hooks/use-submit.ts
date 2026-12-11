import { useMutation, useQueryClient } from "@tanstack/react-query";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type { SubmitPaymentDto } from "@/lib/contract/schemas";
import { payKeys } from "@/lib/pay/query-keys";

export const useSubmit = (id: string) => {
    const client = useQueryClient();

    return useMutation({
        mutationFn: async (input: SubmitPaymentDto) =>
            (await query.post(routes.checkoutSubmit(id), input)).data.id,
        onSettled: () =>
            client.invalidateQueries({ queryKey: payKeys.status(id) }),
    });
};
