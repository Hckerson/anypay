import type { PayError } from "@/lib/pay/errors";

export const LEG_STATUS = {
    waiting: "waiting",
    submitting: "submitting",
    submitted: "submitted",
    landed: "landed",
    failed: "failed",
} as const;

export type LegStatus = (typeof LEG_STATUS)[keyof typeof LEG_STATUS];

export const BATCH_PHASE = {
    idle: "idle",
    signing: "signing",
    submitting: "submitting",
    done: "done",
    failed: "failed",
} as const;

export type BatchPhase = (typeof BATCH_PHASE)[keyof typeof BATCH_PHASE];

export const BATCH_NEXT = {
    none: "none",
    retrySigning: "retrySigning",
    replan: "replan",
} as const;

export type BatchNext = (typeof BATCH_NEXT)[keyof typeof BATCH_NEXT];

export type BatchLeg = {
    quoteId: string;
    status: LegStatus;
    paymentId: string | null;
    error: PayError | null;
};

export type BatchState = {
    phase: BatchPhase;
    legs: BatchLeg[];
    next: BatchNext;
    error: PayError | null;
};

export type BatchEvent =
    | { type: "start"; quoteIds: string[] }
    | { type: "signed" }
    | { type: "signFailed"; error: PayError }
    | { type: "submitting"; index: number }
    | { type: "submitted"; index: number; paymentId: string }
    | { type: "landed"; index: number }
    | { type: "legFailed"; index: number; error: PayError }
    | { type: "firstFailed"; error: PayError }
    | { type: "finished" }
    | { type: "reset" };

export const initialBatchState: BatchState = {
    phase: BATCH_PHASE.idle,
    legs: [],
    next: BATCH_NEXT.none,
    error: null,
};

const SETTLED: ReadonlySet<LegStatus> = new Set([
    LEG_STATUS.submitted,
    LEG_STATUS.landed,
]);

const patchLeg = (
    state: BatchState,
    index: number,
    patch: Partial<BatchLeg>,
): BatchState => ({
    ...state,
    legs: state.legs.map((leg, at) => (at === index ? { ...leg, ...patch } : leg)),
});

export const batchReducer = (
    state: BatchState,
    event: BatchEvent,
): BatchState => {
    switch (event.type) {
        case "reset":
            return initialBatchState;
        case "start":
            return {
                ...initialBatchState,
                phase: BATCH_PHASE.signing,
                legs: event.quoteIds.map((quoteId) => ({
                    quoteId,
                    status: LEG_STATUS.waiting,
                    paymentId: null,
                    error: null,
                })),
            };
        case "signed":
            return { ...state, phase: BATCH_PHASE.submitting };
        case "signFailed":
            return {
                ...state,
                phase: BATCH_PHASE.failed,
                next: BATCH_NEXT.retrySigning,
                error: event.error,
            };
        case "submitting":
            return patchLeg(state, event.index, { status: LEG_STATUS.submitting });
        case "submitted":
            return patchLeg(state, event.index, {
                status: LEG_STATUS.submitted,
                paymentId: event.paymentId,
            });
        case "landed":
            return patchLeg(state, event.index, { status: LEG_STATUS.landed });
        case "legFailed":
            return patchLeg(state, event.index, {
                status: LEG_STATUS.failed,
                error: event.error,
            });
        case "firstFailed":
            return {
                phase: BATCH_PHASE.failed,
                next: BATCH_NEXT.replan,
                error: event.error,
                legs: state.legs.map((leg, index) =>
                    index === 0 || !SETTLED.has(leg.status)
                        ? { ...leg, status: LEG_STATUS.failed, error: event.error }
                        : leg,
                ),
            };
        case "finished": {
            const failed = state.legs.find((leg) => !SETTLED.has(leg.status));
            return failed
                ? {
                      ...state,
                      phase: BATCH_PHASE.failed,
                      next: BATCH_NEXT.replan,
                      error: state.error ?? failed.error,
                  }
                : { ...state, phase: BATCH_PHASE.done, next: BATCH_NEXT.none };
        }
    }
};
