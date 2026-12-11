import { Button } from "@/components/ui/button";
import type { PayFlow } from "@/lib/hooks/use-pay-flow";
import { PAY_ACTION } from "@/lib/pay/constants";
import { PAY_STAGE } from "@/lib/pay/flow";
import { ACTION_LABEL, PAY_COPY } from "@/lib/pay/pay-copy";

type PayActionsProps = { flow: PayFlow; legCount: number };

const FULL = "w-full";

export function PayActions({ flow, legCount }: PayActionsProps) {
    const { stage } = flow;

    if (stage === PAY_STAGE.expired) {
        return (
            <Button size="lg" className={FULL} onClick={flow.requote}>
                {ACTION_LABEL[PAY_ACTION.requote]}
            </Button>
        );
    }

    if (stage === PAY_STAGE.partial) {
        return (
            <Button size="lg" className={FULL} onClick={flow.requote}>
                {PAY_COPY.payRest}
            </Button>
        );
    }

    if (stage !== PAY_STAGE.ready && stage !== PAY_STAGE.paying) return null;

    const label =
        legCount > 1
            ? `${PAY_COPY.paySeveral} ${legCount} ${PAY_COPY.tokens}`
            : PAY_COPY.pay;

    return (
        <div className="flex w-full flex-col items-stretch gap-(--gaps-sm)">
            <Button
                size="lg"
                emphasis="strong"
                tone="accent"
                className={FULL}
                loading={stage === PAY_STAGE.paying}
                onClick={flow.pay}
            >
                {label}
            </Button>
            {legCount > 1 ? (
                <p className="text-center text-sm text-text-secondary">
                    {PAY_COPY.oneApproval}
                </p>
            ) : null}
        </div>
    );
}
