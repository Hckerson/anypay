"use client";

import { Stepper } from "@/components/features/stepper";
import type { BatchState } from "@/lib/pay/batch";
import { PAY_STAGE, type PayStage } from "@/lib/pay/flow";
import { LEG_COPY } from "@/lib/pay/pay-copy";
import { SEND_STEP_LIST, sendStepIndex } from "@/lib/pay/send-steps";

type ApproveAndSendProps = { stage: PayStage; batch: BatchState };

export function ApproveAndSend({ stage, batch }: ApproveAndSendProps) {
    const index = sendStepIndex(stage, batch);
    const steps = SEND_STEP_LIST.map((step) => ({
        id: step.id,
        title: step.title,
        content: (
            <div className="flex flex-col gap-(--gaps-xs)">
                <p className="m-0 text-base text-text">{step.body}</p>
                {batch.legs.length > 1 ? (
                    <ol className="m-0 flex list-none flex-col gap-(--gaps-xs) p-0 text-sm text-text-secondary">
                        {batch.legs.map((leg) => (
                            <li key={leg.quoteId}>{LEG_COPY[leg.status]}</li>
                        ))}
                    </ol>
                ) : null}
            </div>
        ),
    }));
    return (
        <Stepper
            steps={steps}
            step={index}
            finished={stage === PAY_STAGE.paid}
            controls={false}
            allowClickNavigation={false}
        />
    );
}
