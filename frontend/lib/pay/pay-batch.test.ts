import { describe, expect, it, vi } from "vitest";
import type { QuoteResponseDto, StatusResponseDto } from "@/lib/contract/schemas";
import {
    BATCH_NEXT,
    BATCH_PHASE,
    LEG_STATUS,
    batchReducer,
    initialBatchState,
    type BatchEvent,
    type BatchState,
} from "@/lib/pay/batch";
import { LANDING_FAILED, LANDING_TIMED_OUT } from "@/lib/pay/constants";
import { landingWaiter, payBatch, type PayBatchDeps } from "./pay-batch";

const quote = (index: number, createsAccounts = false): QuoteResponseDto => ({
    quoteId: `q${index}`,
    transaction: `tx${index}`,
    createsAccounts,
    expiresAt: "2026-12-10T12:00:30Z",
    inBaseUnits: "1",
    mint: `mint${index}`,
    outUsdcMinor: "1",
    reimbursementUsdcMinor: null,
    rentLamports: "0",
    sponsored: false,
});

const run = async (overrides: Partial<PayBatchDeps> & { quotes: QuoteResponseDto[] }) => {
    let state: BatchState = initialBatchState;
    const calls: string[] = [];
    const deps: PayBatchDeps = {
        sign: vi.fn(async (txs: string[]) => txs.map((tx) => `signed-${tx}`)),
        submit: vi.fn(async (quoteId: string) => {
            calls.push(`submit:${quoteId}`);
            return `pay-${quoteId}`;
        }),
        waitForLanding: vi.fn(async (paymentId: string) => {
            calls.push(`land:${paymentId}`);
        }),
        dispatch: (event: BatchEvent) => {
            state = batchReducer(state, event);
        },
        ...overrides,
    };
    await payBatch(deps);
    return { state, calls, deps };
};

describe("payBatch", () => {
    it("asks the wallet once for every leg, then submits them all", async () => {
        const { state, calls, deps } = await run({ quotes: [quote(0), quote(1), quote(2)] });

        expect(deps.sign).toHaveBeenCalledTimes(1);
        expect(deps.sign).toHaveBeenCalledWith(["tx0", "tx1", "tx2"]);
        expect(calls).toEqual(["submit:q0", "submit:q1", "submit:q2"]);
        expect(deps.submit).toHaveBeenCalledWith("q1", "signed-tx1");
        expect(state.phase).toBe(BATCH_PHASE.done);
        expect(state.legs.map((leg) => leg.paymentId)).toEqual(["pay-q0", "pay-q1", "pay-q2"]);
    });

    it("lands leg 0 alone first when it creates accounts", async () => {
        const { state, calls } = await run({ quotes: [quote(0, true), quote(1)] });

        expect(calls).toEqual(["submit:q0", "land:pay-q0", "submit:q1"]);
        expect(state.legs[0].status).toBe(LEG_STATUS.landed);
        expect(state.phase).toBe(BATCH_PHASE.done);
    });

    it("fails the rest and only offers a re-plan when leg 0 does not land", async () => {
        const { state, calls, deps } = await run({
            quotes: [quote(0, true), quote(1), quote(2)],
            waitForLanding: vi.fn(async () => {
                throw new Error(LANDING_FAILED);
            }),
        });

        expect(calls).toEqual(["submit:q0"]);
        expect(deps.submit).toHaveBeenCalledTimes(1);
        expect(state.legs.every((leg) => leg.status === LEG_STATUS.failed)).toBe(true);
        expect(state).toMatchObject({ phase: BATCH_PHASE.failed, next: BATCH_NEXT.replan });
    });

    it("never submits anything when signing is rejected", async () => {
        const { state, deps } = await run({
            quotes: [quote(0), quote(1)],
            sign: vi.fn(async () => {
                throw new Error("User rejected");
            }),
        });

        expect(deps.submit).not.toHaveBeenCalled();
        expect(state).toMatchObject({ phase: BATCH_PHASE.failed, next: BATCH_NEXT.retrySigning });
    });

    it("re-plans after a partial failure without resending", async () => {
        const { state, deps } = await run({
            quotes: [quote(0), quote(1)],
            submit: vi.fn(async (quoteId: string) => {
                if (quoteId === "q1") throw new Error("boom");
                return `pay-${quoteId}`;
            }),
        });

        expect(deps.submit).toHaveBeenCalledTimes(2);
        expect(state.legs.map((leg) => leg.status)).toEqual([
            LEG_STATUS.submitted,
            LEG_STATUS.failed,
        ]);
        expect(state).toMatchObject({ phase: BATCH_PHASE.failed, next: BATCH_NEXT.replan });
    });

    it("resets to idle", () => {
        expect(batchReducer({ ...initialBatchState, phase: BATCH_PHASE.done }, { type: "reset" }))
            .toEqual(initialBatchState);
    });
});

const status = (paymentStatus: StatusResponseDto["payments"][number]["status"] | null) =>
    ({
        status: "PARTIAL",
        remainingMinor: "0",
        usdcReceivedMinor: "0",
        usdcTargetMinor: "0",
        payments: paymentStatus
            ? [{ id: "p0", signature: null, status: paymentStatus, submittedAt: "t", payer: null, usdcDeltaMinor: null }]
            : [],
    }) satisfies StatusResponseDto;

describe("landingWaiter", () => {
    const clock = () => {
        let at = 0;
        return { now: () => at, sleep: async (ms: number) => void (at += ms) };
    };

    it("resolves once the payment shows as confirmed", async () => {
        const fetchStatus = vi
            .fn()
            .mockResolvedValueOnce(status(null))
            .mockResolvedValueOnce(status("PENDING"))
            .mockResolvedValueOnce(status("CONFIRMED"));

        await expect(landingWaiter({ fetchStatus, ...clock() })("p0")).resolves.toBeUndefined();
        expect(fetchStatus).toHaveBeenCalledTimes(3);
    });

    it("rejects when the payment failed", async () => {
        const fetchStatus = vi.fn().mockResolvedValue(status("FAILED"));

        await expect(landingWaiter({ fetchStatus, ...clock() })("p0")).rejects.toThrow(LANDING_FAILED);
    });

    it("rejects after the timeout", async () => {
        const fetchStatus = vi.fn().mockResolvedValue(status("PENDING"));

        await expect(
            landingWaiter({ fetchStatus, timeoutMs: 10_000, ...clock() })("p0"),
        ).rejects.toThrow(LANDING_TIMED_OUT);
    });
});
