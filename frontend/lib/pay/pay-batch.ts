import type {
    QuoteResponseDto,
    StatusResponseDto,
} from "@/lib/contract/schemas";
import type { BatchEvent } from "@/lib/pay/batch";
import {
    LANDED_PAYMENT_STATUSES,
    LANDING_FAILED,
    LANDING_TIMED_OUT,
    LANDING_TIMEOUT_MS,
    PAYMENT_STATUS,
    STATUS_POLL_MS,
} from "@/lib/pay/constants";
import { payErrorOf } from "@/lib/pay/errors";

export type PayBatchDeps = {
    quotes: QuoteResponseDto[];
    sign: (transactions: string[]) => Promise<string[]>;
    submit: (quoteId: string, signedTransaction: string) => Promise<string>;
    waitForLanding: (paymentId: string) => Promise<void>;
    dispatch: (event: BatchEvent) => void;
};

export type LandingDeps = {
    fetchStatus: () => Promise<StatusResponseDto>;
    sleep?: (ms: number) => Promise<void>;
    now?: () => number;
    intervalMs?: number;
    timeoutMs?: number;
};

const wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

export const landingWaiter =
    ({
        fetchStatus,
        sleep = wait,
        now = () => Date.now(),
        intervalMs = STATUS_POLL_MS,
        timeoutMs = LANDING_TIMEOUT_MS,
    }: LandingDeps) =>
    async (paymentId: string): Promise<void> => {
        const deadline = now() + timeoutMs;
        while (now() < deadline) {
            const { payments } = await fetchStatus();
            const payment = payments.find((entry) => entry.id === paymentId);
            if (payment?.status === PAYMENT_STATUS.FAILED) {
                throw new Error(LANDING_FAILED);
            }
            if (payment && LANDED_PAYMENT_STATUSES.has(payment.status)) return;
            await sleep(intervalMs);
        }
        throw new Error(LANDING_TIMED_OUT);
    };

const submitLeg = async (
    deps: PayBatchDeps,
    signed: string[],
    index: number,
): Promise<string> => {
    deps.dispatch({ type: "submitting", index });
    const paymentId = await deps.submit(deps.quotes[index].quoteId, signed[index]);
    deps.dispatch({ type: "submitted", index, paymentId });
    return paymentId;
};

const submitRest = async (
    deps: PayBatchDeps,
    signed: string[],
    indexes: number[],
) => {
    await Promise.all(
        indexes.map((index) =>
            submitLeg(deps, signed, index).catch((error: unknown) =>
                deps.dispatch({
                    type: "legFailed",
                    index,
                    error: payErrorOf(error),
                }),
            ),
        ),
    );
};

export const payBatch = async (deps: PayBatchDeps): Promise<void> => {
    const { quotes, dispatch } = deps;
    dispatch({ type: "start", quoteIds: quotes.map((quote) => quote.quoteId) });

    let signed: string[];
    try {
        signed = await deps.sign(quotes.map((quote) => quote.transaction));
    } catch (error) {
        dispatch({ type: "signFailed", error: payErrorOf(error) });
        return;
    }
    dispatch({ type: "signed" });

    const indexes = quotes.map((_, index) => index);

    if (quotes[0]?.createsAccounts) {
        try {
            const paymentId = await submitLeg(deps, signed, 0);
            await deps.waitForLanding(paymentId);
            dispatch({ type: "landed", index: 0 });
        } catch (error) {
            dispatch({ type: "firstFailed", error: payErrorOf(error) });
            return;
        }
        await submitRest(deps, signed, indexes.slice(1));
    } else {
        await submitRest(deps, signed, indexes);
    }

    dispatch({ type: "finished" });
};
