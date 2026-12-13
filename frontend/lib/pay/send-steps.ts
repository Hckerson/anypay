import { BATCH_PHASE, type BatchState } from "@/lib/pay/batch";
import { SEND_STEPS } from "@/lib/pay/checkout-copy";
import { PAY_STAGE, type PayStage } from "@/lib/pay/flow";
import { PAY_COPY } from "@/lib/pay/pay-copy";

export const SEND_STEP_LIST = [
    { id: "approve", title: SEND_STEPS.approve, body: PAY_COPY.paying },
    { id: "send", title: SEND_STEPS.send, body: PAY_COPY.submitting },
    { id: "confirm", title: SEND_STEPS.confirm, body: PAY_COPY.confirming },
    { id: "done", title: SEND_STEPS.done, body: PAY_COPY.paid },
] as const;

export const sendStepIndex = (stage: PayStage, batch: BatchState): number => {
    if (stage === PAY_STAGE.paid) return 3;
    if (stage === PAY_STAGE.confirming || stage === PAY_STAGE.partial) return 2;
    if (stage === PAY_STAGE.paying && batch.phase === BATCH_PHASE.submitting) return 1;
    return 0;
};
