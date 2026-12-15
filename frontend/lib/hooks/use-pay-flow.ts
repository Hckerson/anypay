import { useCallback, useMemo, useState } from "react";
import type { CreateQuoteDto, InvoiceResponseDto } from "@/lib/contract/schemas";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { usePayBatch } from "@/lib/hooks/use-pay-batch";
import { usePaymentStatus } from "@/lib/hooks/use-payment-status";
import { usePlan } from "@/lib/hooks/use-plan";
import { useQuote } from "@/lib/hooks/use-quote";
import { useQuoteBatch } from "@/lib/hooks/use-quote-batch";
import { useScan } from "@/lib/hooks/use-scan";
import { BATCH_NEXT, BATCH_PHASE } from "@/lib/pay/batch";
import { PAY_ACTION } from "@/lib/pay/constants";
import { retryDeadline } from "@/lib/pay/countdown";
import { payErrorOf } from "@/lib/pay/errors";
import {
    earliestExpiry,
    modeOf,
    nothingCovers,
    reimbursementOf,
    rentOf,
    sponsoredFor,
    stageOf,
} from "@/lib/pay/flow";

export type PayFlow = ReturnType<typeof usePayFlow>;

export const usePayFlow = (
    id: string,
    owner: string | null,
    selection: string | null,
    network: InvoiceResponseDto["network"],
) => {
    const [sponsorOff, setSponsorOff] = useState(false);
    const mode = modeOf(selection);
    const options = useScan(id, owner).data?.options ?? [];
    const sponsored = sponsoredFor(options, sponsorOff);
    const option =
        mode === "single"
            ? (options.find((entry) => entry.mint === selection) ?? null)
            : null;

    const planQuery = usePlan(id, owner, sponsored, nothingCovers(options));
    const quoteInput: CreateQuoteDto | null =
        owner && option
            ? {
                  owner,
                  mint: option.mint,
                  sponsored: option.feeCovered && !sponsorOff,
              }
            : null;
    const single = useQuote(id, quoteInput);
    const batchQuotes = useQuoteBatch(
        id,
        mode === "plan" ? (planQuery.data ?? null) : null,
    );
    const quoteQuery = mode === "plan" ? batchQuotes : single;
    const batchData = batchQuotes.data;
    const singleData = single.data;
    const quotes = useMemo(
        () =>
            mode === "plan"
                ? batchData
                : singleData
                  ? [singleData]
                  : undefined,
        [batchData, mode, singleData],
    );

    const payment = usePayBatch(id, network);
    const statusQuery = usePaymentStatus(
        id,
        payment.state.phase !== BATCH_PHASE.idle,
    );
    const countdown = useCountdown(quotes ? earliestExpiry(quotes) : null);

    const failedQuery =
        mode === "plan" && planQuery.isError ? planQuery : quoteQuery;
    const stage = stageOf({
        owner,
        mode,
        plan: {
            pending: planQuery.isPending && planQuery.fetchStatus !== "idle",
            data: planQuery.data,
        },
        quotes: {
            pending: quoteQuery.isFetching,
            failed: failedQuery.isError,
            data: quotes,
        },
        expired: countdown.expired,
        batch: payment.state,
        status: statusQuery.data,
    });

    const error = payment.state.error
        ? {
              ...payment.state.error,
              action:
                  payment.state.next === BATCH_NEXT.replan
                      ? PAY_ACTION.replan
                      : PAY_ACTION.retry,
          }
        : failedQuery.isError
          ? payErrorOf(failedQuery.error)
          : null;
    const waitUntil = failedQuery.isError
        ? retryDeadline(error?.retryAfter, failedQuery.errorUpdatedAt)
        : null;

    const { pay: payQuotes, reset } = payment;
    const { refetch: refetchQuote } = quoteQuery;
    const { refetch: refetchPlan } = planQuery;

    const pay = useCallback(() => {
        if (quotes) void payQuotes(quotes);
    }, [payQuotes, quotes]);

    const requote = useCallback(() => {
        reset();
        void (mode === "plan" ? refetchPlan() : refetchQuote());
    }, [mode, refetchPlan, refetchQuote, reset]);

    const payOwnFee = useCallback(() => {
        reset();
        setSponsorOff(true);
    }, [reset]);

    return {
        stage,
        mode,
        option,
        options,
        plan: planQuery.data,
        quotes,
        sponsored: quotes?.some((quote) => quote.sponsored) ?? false,
        reimbursementUsdcMinor: quotes ? reimbursementOf(quotes) : null,
        rentLamports: quotes ? rentOf(quotes) : null,
        secondsLeft: countdown.secondsLeft,
        batch: payment.state,
        status: statusQuery.data,
        error,
        waitUntil,
        pickerSponsored: sponsored,
        devnetHint: payment.devnetHint,
        pay,
        requote,
        payOwnFee,
        reset,
    };
};
