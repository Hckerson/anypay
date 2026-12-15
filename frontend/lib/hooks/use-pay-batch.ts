import { useCallback, useMemo, useReducer } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWallet } from "@solana/wallet-adapter-react";
import { query } from "@/lib/api-client";
import { routes } from "@/lib/contract/routes";
import type {
    InvoiceResponseDto,
    QuoteResponseDto,
    SubmitPaymentDto,
} from "@/lib/contract/schemas";
import { batchReducer, initialBatchState } from "@/lib/pay/batch";
import { landingWaiter, payBatch } from "@/lib/pay/pay-batch";
import { payKeys } from "@/lib/pay/query-keys";
import { signAll } from "@/lib/pay/signing";
import { chainSignerOf, needsDevnetHint } from "@/lib/wallet/chain-signer";

export const usePayBatch = (id: string, network: InvoiceResponseDto["network"]) => {
    const wallet = useWallet();
    const address = wallet.publicKey?.toBase58() ?? null;
    const adapter = wallet.wallet?.adapter;
    const chain = useMemo(() => chainSignerOf(adapter, address, network), [adapter, address, network]);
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
                sign: (transactions) => signAll({ ...wallet, chain }, transactions),
                submit,
                waitForLanding: landingWaiter({ fetchStatus }),
                dispatch,
            });
            await client.invalidateQueries({ queryKey: payKeys.status(id) });
        },
        [chain, client, id, wallet],
    );

    const reset = useCallback(() => dispatch({ type: "reset" }), []);

    return { state, pay, reset, devnetHint: needsDevnetHint(network, address ? (adapter?.name ?? null) : null, chain) };
};
