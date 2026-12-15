"use client";

import { Callout } from "@/components/features/callout";
import { ApproveAndSend } from "@/components/sections/approve-and-send";
import { PriceHold } from "@/components/sections/price-hold";
import { SafetyDetail } from "@/components/sections/safety-detail";
import { Button } from "@/components/ui/button";
import type { TokenOptionDto } from "@/lib/contract/schemas";
import type { PayFlow } from "@/lib/hooks/use-pay-flow";
import { useTokenSafety } from "@/lib/hooks/use-token-safety";
import { PAY_ACTION } from "@/lib/pay/constants";
import { PAY_STAGE } from "@/lib/pay/flow";
import { ACTION_LABEL, PAY_COPY } from "@/lib/pay/pay-copy";
import { quoteLines } from "@/lib/pay/quote-lines";

const SAFE = "SAFE";

const STATUS_LINE_CLASS = "m-0 text-sm text-text-secondary";

const HINT_STAGES: ReadonlySet<string> = new Set([PAY_STAGE.ready, PAY_STAGE.expired, PAY_STAGE.paying]);

const PAYING_STAGES: ReadonlySet<string> = new Set([PAY_STAGE.paying, PAY_STAGE.confirming, PAY_STAGE.failed, PAY_STAGE.paid]);

type CheckoutDetailProps = {
    flow: PayFlow;
    option: TokenOptionDto | null;
    onCancel: () => void;
};

export function CheckoutDetail({ flow, option, onCancel }: CheckoutDetailProps) {
    const flagged = option !== null && option.safety !== SAFE;
    const safety = useTokenSafety(option?.mint ?? "", flagged);
    const { stage, error, quotes, options, plan } = flow;

    const runAction = () => {
        if (!error) return;
        if (error.action === PAY_ACTION.payOwnFee) flow.payOwnFee();
        else if (error.action === PAY_ACTION.pickAnotherToken) onCancel();
        else flow.requote();
    };

    return (
        <div className="flex flex-col gap-(--gaps-md)">
            {flagged ? (
                <SafetyDetail
                    safety={safety.data}
                    pending={safety.isPending}
                    failed={safety.isError}
                    onRetry={() => void safety.refetch()}
                    onBack={onCancel}
                />
            ) : null}
            {stage === PAY_STAGE.planning || stage === PAY_STAGE.quoting ? (
                <p role="status" className={STATUS_LINE_CLASS}>
                    {stage === PAY_STAGE.planning ? PAY_COPY.planning : PAY_COPY.quoting}
                </p>
            ) : null}
            {HINT_STAGES.has(stage) && flow.devnetHint ? <Callout tone="warning" title={PAY_COPY.devnetHint} description={PAY_COPY.devnetHintBody} /> : null}
            {error ? (
                <Callout
                    live
                    tone="danger"
                    title={error.message}
                    action={
                        <Button size="sm" variant="outline" onClick={runAction}>
                            {ACTION_LABEL[error.action]}
                        </Button>
                    }
                />
            ) : null}
            {(stage === PAY_STAGE.ready || stage === PAY_STAGE.expired) && quotes ? (
                <PriceHold
                    lines={quoteLines(quotes, options, plan)}
                    quote={{
                        sponsored: flow.sponsored,
                        reimbursementUsdcMinor: flow.reimbursementUsdcMinor,
                        rentLamports: flow.rentLamports,
                    }}
                    secondsLeft={flow.secondsLeft}
                    onPay={flow.pay}
                    onCancel={onCancel}
                    onRequote={flow.requote}
                />
            ) : null}
            {PAYING_STAGES.has(stage) ? <ApproveAndSend stage={stage} batch={flow.batch} /> : null}
        </div>
    );
}
