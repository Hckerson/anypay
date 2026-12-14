import { useCallback, useReducer } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWallet } from "@solana/wallet-adapter-react";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type {
    QuoteResponseDto,
    SubmitPaymentDto,
} from "@/lib/contract/schemas";
import { batchReducer, initialBatchState } from "@/lib/pay/batch";
import { landingWaiter, payBatch } from "@/lib/pay/pay-batch";
import { payKeys } from "@/lib/pay/query-keys";
import { signAll } from "@/lib/pay/signing";

export const usePayBatch = (id: string) => {
    const wallet = useWallet();
    const client = useQueryClient();
    const [state, dispatch] = useReducer(batchReducer, initialBatchState);

    const pay = useCallback(
        async (quotes: QuoteResponseDto[]) => {
            const submit = async (quoteId: string, signedTransaction: string) => {
                const body: SubmitPaymentDto = { quoteId, signedTransaction };
                return (await query.post(routes.checkoutSubmit(id), body)).data
                    .id;
            };
            const fetchStatus = async () =>
                (await query.get(routes.checkoutStatus(id))).data;

            await payBatch({
                quotes,
                sign: (transactions) => signAll(wallet, transactions),
                submit,
                waitForLanding: landingWaiter({ fetchStatus }),
                dispatch,
            });
            await client.invalidateQueries({ queryKey: payKeys.status(id) });
        },
        [client, id, wallet],
    );

    const reset = useCallback(() => dispatch({ type: "reset" }), []);

    return { state, pay, reset };
};
